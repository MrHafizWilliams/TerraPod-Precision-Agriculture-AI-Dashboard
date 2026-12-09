import sys
import time
import re
import requests
import serial

# Configuration (optionally pass COM port on command line: python serial_bridge.py COM4)
COM_PORT = sys.argv[1] if len(sys.argv) > 1 else "COM4"
BAUD_RATE = 115200      # Matches Serial.begin(115200) in your sketch
FLASK_INGEST_URL = "http://127.0.0.1:5000/api/device/ingest"

print(f"\n=======================================================")
print(f" 🔌 TerraPod USB Serial Bridge Active ({COM_PORT} @ {BAUD_RATE})")
print(f" Streaming live readings directly to Flask Dashboard...")
print(f"=======================================================\n")

def parse_and_forward(line_text):
    """
    Parses Serial Monitor lines from both old & new firmware formats:
    [Sensors] Temp: 26.6 C | Water: 52% (raw 2157) | NPK: 203/269/40 mg/kg (N/P/K)
    [Sensors] Temp raw: 28.69 C (OK) | Water: 0% (raw 0) | NPK: no data | DHT11: no data
    """
    if "[Sensors]" not in line_text:
        return

    # Extract Soil Temperature (supports both 'Temp:' and 'Temp raw:')
    temp_match = re.search(r'Temp(?:\s+raw)?:\s*(-?\d+\.?\d*)\s*C(?:\s*\((OK|ERR)\))?', line_text)
    # Extract Water Level & Raw ADC
    water_match = re.search(r'Water:\s*(\d+)%\s*\(raw\s*(\d+)\)', line_text)
    # Extract NPK
    npk_match = re.search(r'NPK:\s*(\d+)/(\d+)/(\d+)', line_text)

    if temp_match:
        temp_val = float(temp_match.group(1))
        temp_flag = temp_match.group(2)
        temp_valid = (temp_flag != 'ERR') and (-100 < temp_val < 85)
    else:
        temp_val = -127.0
        temp_valid = False

    water_pct = int(water_match.group(1)) if water_match else 0
    water_raw = int(water_match.group(2)) if water_match else 0

    if npk_match:
        n_val = int(npk_match.group(1))
        p_val = int(npk_match.group(2))
        k_val = int(npk_match.group(3))
        npk_valid = True
    else:
        n_val, p_val, k_val = -1, -1, -1
        npk_valid = False

    payload = {
        "temperature": temp_val,
        "tempValid": temp_valid,
        "waterLevelPercent": water_pct,
        "waterLevelRaw": water_raw,
        "npkValid": npk_valid,
        "nitrogen": n_val,
        "phosphorous": p_val,
        "potassium": k_val
    }

    try:
        r = requests.post(FLASK_INGEST_URL, json=payload, timeout=2)
        if r.status_code == 200:
            npk_str = f"{n_val}/{p_val}/{k_val} mg/kg" if npk_valid else "no data"
            temp_str = f"{temp_val}°C" if temp_valid else "ERR"
            print(f"[Bridge Forward OK] Temp={temp_str} | Water={water_pct}% (raw {water_raw}) | NPK={npk_str}")
    except Exception as e:
        print(f"[Bridge Warning] Could not reach Flask server: {e}")

def main():
    while True:
        try:
            ser = serial.Serial(COM_PORT, BAUD_RATE, timeout=2)
            print(f"Connected to {COM_PORT} successfully!")
            
            while True:
                try:
                    line = ser.readline().decode('utf-8', errors='ignore').strip()
                    if line:
                        print(f"Raw Serial: {line}")
                        parse_and_forward(line)
                except serial.SerialException:
                    print("Serial read error, reconnecting...")
                    break
                except Exception as ex:
                    print(f"Parsing error: {ex}")

        except serial.SerialException:
            print(f"Waiting for {COM_PORT} to become available... (Make sure Arduino IDE Serial Monitor is closed)")
            time.sleep(3)

if __name__ == "__main__":
    main()
