import os
import json
import re
import time
import csv
import threading
import requests
from io import StringIO
from flask import Flask, render_template, jsonify, request, Response
from dotenv import load_dotenv
from groq import Groq

try:
    import serial
    from serial.tools import list_ports
    HAS_PYSERIAL = True
except ImportError:
    HAS_PYSERIAL = False

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = "openai/gpt-oss-120b"
GOOGLE_APPS_SCRIPT_URL = os.getenv("GOOGLE_APPS_SCRIPT_URL", "")

# In-memory storage for ESP32 live device telemetry
device_telemetry_history = []
last_device_ingest_time = 0
last_http_ingest_time = 0
last_sheets_sync_time = 0
SHEETS_SYNC_INTERVAL_SEC = 180  # Throttle Google Sheets forwarding to once per 3 minutes
SERIAL_PORT_CONFIG = os.getenv("ESP32_COM_PORT", "COM4")
SERIAL_BAUD_RATE = int(os.getenv("ESP32_BAUD_RATE", "115200"))


def record_telemetry(temp, temp_valid, water_pct, water_raw, npk_valid, n_val, p_val, k_val, source="HTTP", skip_sheets=False):
    """Stores a telemetry reading into in-memory history and throttles Google Sheets sync."""
    global last_device_ingest_time, last_http_ingest_time, last_sheets_sync_time

    record = {
        'N': int(round(n_val)) if (npk_valid and n_val >= 0) else -1,
        'P': int(round(p_val)) if (npk_valid and p_val >= 0) else -1,
        'K': int(round(k_val)) if (npk_valid and k_val >= 0) else -1,
        'temperature': round(float(temp), 1) if (temp_valid and float(temp) > -100) else -127.0,
        'tempValid': bool(temp_valid),
        'npkValid': bool(npk_valid),
        'waterLevelPercent': max(0, min(100, int(water_pct))),
        'waterLevelRaw': int(water_raw),
        'timestamp': time.time()
    }

    device_telemetry_history.append(record)
    if len(device_telemetry_history) > 100:
        device_telemetry_history.pop(0)

    now = time.time()
    last_device_ingest_time = now
    if source == "HTTP":
        last_http_ingest_time = now

    npk_str = f"{record['N']}/{record['P']}/{record['K']} mg/kg" if record['npkValid'] else "no data"
    temp_str = f"{record['temperature']}°C" if record['tempValid'] else "ERR"
    print(f"[LIVE ESP32 {source}] Temp={temp_str} | Water={record['waterLevelPercent']}% (raw {record['waterLevelRaw']}) | NPK={npk_str}", flush=True)

    if not skip_sheets and (now - last_sheets_sync_time >= SHEETS_SYNC_INTERVAL_SEC):
        last_sheets_sync_time = now
        threading.Thread(target=forward_to_google_sheets, args=(record,), daemon=True).start()

    return record


def _detect_esp32_port():
    """Returns preferred COM port if present, otherwise auto-detects USB-UART ESP32 port."""
    if not HAS_PYSERIAL:
        return None
    ports = list(list_ports.comports())
    port_names = [p.device for p in ports]
    if SERIAL_PORT_CONFIG and SERIAL_PORT_CONFIG in port_names:
        return SERIAL_PORT_CONFIG
    for p in ports:
        desc = f"{p.description} {p.manufacturer or ''}".lower()
        if any(k in desc for k in ("cp210", "ch340", "ch910", "usb serial", "silicon labs", "uart", "esp32")):
            return p.device
    return port_names[0] if port_names else SERIAL_PORT_CONFIG


def _usb_serial_reader_loop():
    """Background daemon that streams live ESP32 USB serial readings directly into the dashboard."""
    if not HAS_PYSERIAL:
        print("[USB Serial Auto-Sync] pyserial not installed; skipping direct USB sync.", flush=True)
        return

    warned_busy = False
    while True:
        port = _detect_esp32_port()
        if not port:
            time.sleep(3)
            continue
        try:
            # Open without asserting DTR/RTS reset pulse where supported
            ser = serial.Serial()
            ser.port = port
            ser.baudrate = SERIAL_BAUD_RATE
            ser.timeout = 2
            ser.dtr = False
            ser.rts = False
            ser.open()
            warned_busy = False
            print(f"[USB Serial Auto-Sync] Connected to {port} @ {SERIAL_BAUD_RATE} baud", flush=True)

            while True:
                line = ser.readline().decode('utf-8', errors='ignore').strip()
                if not line or "[Sensors]" not in line:
                    continue
                # Avoid duplicate entries if WiFi HTTP ingest is actively arriving
                if time.time() - last_http_ingest_time < 8:
                    continue

                temp_match = re.search(r'Temp(?:\s+raw)?:\s*(-?\d+\.?\d*)\s*C(?:\s*\((OK|ERR)\))?', line)
                water_match = re.search(r'Water:\s*(\d+)%\s*\(raw\s*(\d+)\)', line)
                npk_match = re.search(r'NPK:\s*(\d+)/(\d+)/(\d+)', line)

                if temp_match:
                    temp_val = float(temp_match.group(1))
                    temp_valid = (temp_match.group(2) != 'ERR') and (-100 < temp_val < 85)
                else:
                    temp_val = -127.0
                    temp_valid = False

                water_pct = int(water_match.group(1)) if water_match else 0
                water_raw = int(water_match.group(2)) if water_match else 0

                if npk_match:
                    n_val, p_val, k_val = int(npk_match.group(1)), int(npk_match.group(2)), int(npk_match.group(3))
                    npk_valid = True
                else:
                    n_val, p_val, k_val = -1, -1, -1
                    npk_valid = False

                record_telemetry(temp_val, temp_valid, water_pct, water_raw, npk_valid, n_val, p_val, k_val, source=f"USB {port}")
        except Exception as e:
            if not warned_busy:
                print(f"[USB Serial Auto-Sync] Waiting for {port} (close Arduino Serial Monitor if open): {e}", flush=True)
                warned_busy = True
            time.sleep(3)


def forward_to_google_sheets(record):
    """Asynchronously posts live sensor packet to Google Apps Script Web App."""
    if not GOOGLE_APPS_SCRIPT_URL:
        return
    try:
        payload = {
            "nitrogen": record['N'],
            "phosphorous": record['P'],
            "potassium": record['K'],
            "temperature": record['temperature'],
            "waterLevelPercent": record['waterLevelPercent'],
            "waterLevelRaw": record['waterLevelRaw']
        }
        res = requests.post(GOOGLE_APPS_SCRIPT_URL, json=payload, timeout=10)
        print(f"[Google Sheets Cloud Sync] Appended to Sheet OK (HTTP {res.status_code})")
    except Exception as e:
        print(f"[Google Sheets Cloud Sync Error] {e}")


@app.route("/api/device/ingest", methods=["GET", "POST"])
def api_device_ingest():
    """Endpoint for ESP32 to upload real-time Soil Telemetry matching Serial Monitor & OLED."""
    global last_device_ingest_time, last_sheets_sync_time
    
    if request.method == "GET":
        return jsonify({
            "status": "online",
            "active": (time.time() - last_device_ingest_time) < 120 if last_device_ingest_time else False,
            "total_records": len(device_telemetry_history),
            "last_seen_seconds_ago": round(time.time() - last_device_ingest_time, 1) if last_device_ingest_time else None
        })

    data = request.get_json(silent=True) or {}
    if not data:
        return jsonify({"status": "error", "message": "No JSON payload received"}), 400

    # Parse payload sent from ESP32 HTTPClient POST
    temp = float(data.get("temperature", 0.0))
    temp_valid = bool(data.get("tempValid", True))
    npk_valid = bool(data.get("npkValid", True))
    water_pct = int(data.get("waterLevelPercent", 0))
    water_raw = int(data.get("waterLevelRaw", 0))
    n_val = float(data.get("nitrogen", 0.0))
    p_val = float(data.get("phosphorous", 0.0))
    k_val = float(data.get("potassium", 0.0))
    skip_sheets = bool(data.get("skipBackendSheetsSync", False))

    record = record_telemetry(
        temp, temp_valid, water_pct, water_raw,
        npk_valid, n_val, p_val, k_val,
        source="HTTP", skip_sheets=skip_sheets
    )

    return jsonify({
        "status": "success",
        "message": "Telemetry received and synced to cloud",
        "record_count": len(device_telemetry_history),
        "latest": record
    }), 200


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/data")
def api_data():
    """Serves real-time sensor telemetry data matching ESP32 Serial Monitor & OLED."""
    if device_telemetry_history:
        records = device_telemetry_history[-20:]
        latest = records[-1]
        data_source = "ESP32 Hardware Node (Live Hardware Stream)"
        
        display_n = latest['N'] if latest['npkValid'] else "no data"
        display_p = latest['P'] if latest['npkValid'] else "no data"
        display_k = latest['K'] if latest['npkValid'] else "no data"
        display_temp = latest['temperature'] if latest['tempValid'] else "ERR"
        display_water = latest['waterLevelPercent']
    else:
        records = []
        latest = None
        data_source = "ESP32 Hardware Node (Awaiting ESP32 Packet...)"
        display_n = display_p = display_k = display_temp = display_water = "--"

    formatted_records = []
    for r in records:
        formatted_records.append({
            'N': r['N'] if r['npkValid'] else "no data",
            'P': r['P'] if r['npkValid'] else "no data",
            'K': r['K'] if r['npkValid'] else "no data",
            'temperature': r['temperature'] if r['tempValid'] else "ERR",
            'tempValid': r.get('tempValid', True),
            'npkValid': r.get('npkValid', True),
            'waterLevelPercent': int(r['waterLevelPercent']),
            'waterLevelRaw': int(r.get('waterLevelRaw', 0)),
            'time_str': time.strftime('%H:%M:%S', time.localtime(r.get('timestamp', time.time())))
        })

    return jsonify({
        'status': 'success',
        'source': data_source,
        'count': len(formatted_records),
        'has_live_hardware': len(device_telemetry_history) > 0,
        'latest': {
            'N': display_n,
            'P': display_p,
            'K': display_k,
            'temperature': display_temp,
            'waterLevelPercent': display_water
        },
        'records': formatted_records
    })


@app.route("/api/export-csv")
def export_csv():
    """Generates downloadable Excel-compatible CSV file of sensor records."""
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(["Timestamp", "Nitrogen_N_mg_kg", "Phosphorous_P_mg_kg", "Potassium_K_mg_kg", "Soil_Temperature_C", "Water_Level_Percent", "Water_Level_Raw_ADC"])
    
    records_to_export = device_telemetry_history if device_telemetry_history else []
    for r in records_to_export:
        t_str = time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(r.get('timestamp', time.time())))
        n_val = r['N'] if r.get('npkValid') else "no data"
        p_val = r['P'] if r.get('npkValid') else "no data"
        k_val = r['K'] if r.get('npkValid') else "no data"
        temp_val = r['temperature'] if r.get('tempValid') else "ERR"
        writer.writerow([t_str, n_val, p_val, k_val, temp_val, r['waterLevelPercent'], r['waterLevelRaw']])

    output.seek(0)
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-disposition": "attachment; filename=terrapod_sensor_telemetry.csv"}
    )


@app.route("/api/recommend", methods=["POST"])
def api_recommend():
    """Generates AI crop & soil recommendation based on ESP32 sensor readings."""
    req_data = request.get_json(silent=True) or {}
    records = req_data.get('records', [])
    lang = req_data.get('lang', 'en')
    
    if not records:
        records = device_telemetry_history[-20:] if device_telemetry_history else []
    
    if not GROQ_API_KEY:
        return jsonify({
            'status': 'error',
            'message': 'GROQ_API_KEY environment variable is not configured.'
        }), 400
    
    # Format data for prompt
    telemetry_lines = ["N_mg_kg,P_mg_kg,K_mg_kg,Soil_Temperature_C,Water_Level_Percent"]
    for r in records:
        n = r.get('N', 80) if (isinstance(r.get('N'), (int, float)) and r.get('N', 0) >= 0) else 80
        p = r.get('P', 45) if (isinstance(r.get('P'), (int, float)) and r.get('P', 0) >= 0) else 45
        k = r.get('K', 42) if (isinstance(r.get('K'), (int, float)) and r.get('K', 0) >= 0) else 42
        t = r.get('temperature', 25.0) if (isinstance(r.get('temperature'), (int, float)) and r.get('temperature', 0) > -100) else 25.0
        w = r.get('waterLevelPercent', 50) if isinstance(r.get('waterLevelPercent'), (int, float)) else 50
        telemetry_lines.append(f"{n},{p},{k},{t},{w}")
    telemetry_text = "\n".join(telemetry_lines)

    lang_instruction = "Write the 'recommended_crop', 'confidence', and 'reasoning' in Bahasa Melayu (Malay)." if lang == 'ms' else "Write the output in English."

    prompt = f"""
Analyze the following real-time TerraPod sensor measurements from ESP32:
- Nitrogen (N), Phosphorous (P), Potassium (K) in mg/kg
- Soil Temperature (°C)
- Water Level (%)

Telemetry Records:
{telemetry_text}

Based on these specific Soil Nutrient levels (NPK), Soil Temperature, and Water Moisture conditions, determine the most suitable crop to cultivate and provide agronomic guidance.

{lang_instruction}

Respond ONLY with a valid raw JSON object formatted exactly as follows:
{{
  "recommended_crop": "Crop Name",
  "confidence": "High / Sederhana / Tinggi",
  "reasoning": "Agronomic analysis based on NPK soil nutrients, soil temperature, and water moisture level."
}}

Do NOT wrap the output in ```json markdown code blocks. Output ONLY raw JSON text.
"""

    try:
        client = Groq(api_key=GROQ_API_KEY)
        completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {
                "role": "system",
                "content": "You are a JSON API endpoint. Output ONLY JSON text starting with '{' and ending with '}'."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.1,
        max_completion_tokens=4096,
        reasoning_effort="low",  # gpt-oss only accepts low / medium / high
        top_p=0.95
    )
            
        raw_text = completion.choices[0].message.content.strip()
        cleaned_text = re.sub(r'<think>[\s\S]*?</think>', '', raw_text, flags=re.IGNORECASE).strip()
        cleaned_text = re.sub(r'^```(json)?\s*', '', cleaned_text, flags=re.IGNORECASE)
        cleaned_text = re.sub(r'\s*```$', '', cleaned_text).strip()
        
        json_match = re.search(r'\{[\s\S]*\}', cleaned_text)
        if json_match:
            cleaned_text = json_match.group(0)

        try:
            parsed_json = json.loads(cleaned_text)
        except json.JSONDecodeError:
            parsed_json = {
                "recommended_crop": "Target Crop",
                "confidence": "Medium",
                "reasoning": raw_text
            }

        return jsonify({
            'status': 'success',
            'model': GROQ_MODEL,
            'recommendation': parsed_json
        })
        
    except Exception as e:
        print(f"Groq API Error: {e}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    # Start built-in USB serial bridge in the active Flask process (avoid double-opening under debug reloader)
    if os.environ.get("WERKZEUG_RUN_MAIN") == "true" or not os.getenv("FLASK_DEBUG_RELOAD", "1"):
        threading.Thread(target=_usb_serial_reader_loop, daemon=True).start()
    print(f"\n[TerraPod AI] Real-time ESP32 Dashboard running on http://127.0.0.1:{port}\n")
    app.run(host="0.0.0.0", port=port, debug=True)
