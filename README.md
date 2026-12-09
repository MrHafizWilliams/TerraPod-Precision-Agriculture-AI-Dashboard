# 🌾 TerraPod — Precision Agriculture AI Dashboard

**TerraPod** is a full-stack IoT and AI-powered precision agriculture monitoring dashboard developed by **Makers USM (Universiti Sains Malaysia)**. It streams real-time soil telemetry from an **ESP32 NodeMCU-32S** sensor node—measuring **Nitrogen (N)**, **Phosphorous (P)**, **Potassium (K)**, **Soil Temperature**, and **Water Level**—into a web dashboard with visual analytics, an 8-zone farm plot map, target crop baselines, CSV/Google Sheets logging, and **Groq LLM** agronomic crop recommendations.

---

## ✨ Key Dashboard Features

- **📡 Live Telemetry Mode**
  - Real-time summary cards with dynamic threshold progress bars for **N, P, K (mg/kg)**, **Soil Temperature (°C)**, and **Water Level (%)**.
  - Live **ESP32 Sensor Readings** table (including raw ADC water values) that auto-refreshes every **3 seconds**.
  - Connection status indicator (`ESP32 Hardware Connected`, `ESP32 Standby Mode`, or `Connection Error`).
- **📈 Analytics & Trends Mode**
  - Five dedicated real-time **Chart.js** line charts (N, P, K, Soil Temperature, Water Level) auto-updating every 3 seconds.
  - Dashed amber **Soil Target Baseline** overlay synced with the selected target crop profile.
- **🗺️ 8-Zone Field Management Plot Map**
  - Interactive 8-plot agricultural map (**P1: Corn**, **P2: Strawberry**, **P3: Rambutan**, **P4: Tomato**, **P5: Chili**, **P6: Mango**, **P7: Banana**, **P8: Paddy**) with aerial field imagery and localized per-zone NPK, temperature, and water level readings.
- **🎛️ Custom Sensor Input Mode**
  - Manually input custom NPK, soil temperature, and water level values to run on-demand AI crop recommendations without hardware connected.
- **🤖 AI Crop Recommendation Engine**
  - Integrates with the **Groq API** (`app.py`) to analyze live or custom telemetry and output a recommended crop, confidence level, and detailed agronomic reasoning, complete with a one-click **Reset** button.
- **🌱 Soil Target Profile & Plant/Crop Description**
  - Built-in optimal nutrient and climate profiles for **9 crops**: Durian, Cempedak, Banana, Paddy (Rice), Mango, Chili, Black Pepper, Tomato, and Coffee.
  - Dynamically updates the right-sidebar **Plant / Crop Description** card with custom SVG illustrations, botanical details, and optimal target pills.
- **🌐 Bilingual Support (EN / MY)**
  - Instant switching between **English (EN)** and **Bahasa Melayu (MY)** across the entire UI and AI recommendation responses.
- **📥 CSV Export & Google Sheets Cloud Sync**
  - Download recorded telemetry directly as an Excel-compatible CSV (`terrapod_sensor_telemetry.csv`).
  - Supports automated Google Sheets logging via a Google Apps Script Web App.
- **🔌 Dual ESP32 Data Ingestion (Wi-Fi + USB Auto-Sync)**
  - Receives live JSON packets over Wi-Fi via `POST /api/device/ingest` **and** includes a built-in background USB serial reader in `app.py` (plus standalone `serial_bridge.py`) to stream directly over USB (`COM4`) when connected to a PC.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, Flask, Groq Python SDK, `python-dotenv`, `requests`, `pyserial` |
| **Frontend** | HTML5, CSS3 (Glassmorphism dark UI), Vanilla JavaScript, Chart.js, Font Awesome |
| **Firmware / IoT** | ESP32 NodeMCU-32S (Arduino C++), RS485 Modbus RTU (UART2), OneWire (DS18B20), I2C OLED (SSD1306/SH1106), DHT11/DHT22 |
| **Cloud & AI** | Groq LLM API, Google Apps Script / Google Sheets |

---

## ⚡ Hardware & ESP32 Pinout

Firmware source: [`terrapod_esp32_firmware/terrapod_esp32_firmware.ino`](terrapod_esp32_firmware/terrapod_esp32_firmware.ino)  
Board: **ESP32 NodeMCU-32S (38-pin)** (`ESP32 Dev Module` in Arduino IDE)

| Component | Protocol / Signal | ESP32 GPIO | Notes |
| :--- | :--- | :--- | :--- |
| **RS485 Soil NPK Probe** | UART2 / Modbus RTU (4800 baud) | `GPIO 16` (RX), `GPIO 17` (TX) | Requires external 5V–12V supply + common GND; optional `PIN_NPK_DE_RE` for manual MAX485 |
| **DS18B20 Soil Temp** | OneWire Digital | `GPIO 4` | Requires 4.7kΩ pull-up resistor to 3.3V |
| **Water Level Sensor** | Analog (ADC1) | `GPIO 34` | Safe alongside Wi-Fi; power with 3.3V |
| **DHT11 / DHT22 Air Sensor** | Single-Wire Digital | `GPIO 14` | Requires 4.7kΩ–10kΩ pull-up resistor to 3.3V (ESP32-native microsecond reader) |
| **128×64 OLED Display** | I2C (`0x3C`) | `GPIO 5` (SDA), `GPIO 18` (SCL) | SSD1306 (or set `OLED_IS_SH1106 true` for SH1106) |
| **Water Pump Relay** | Digital Output | `GPIO 13` | Active-LOW (`RELAY_ACTIVE_LOW true`) |

---

## 📁 Project Structure

```text
.
├── app.py                              # Flask web server, Groq AI endpoint, API routes & USB auto-sync
├── serial_bridge.py                    # Standalone USB Serial-to-Flask bridge script
├── requirements.txt                    # Python dependencies
├── .env.example                        # Environment variable template
├── crop_recommendation.ipynb           # Exploratory ML/AI notebook
├── templates/
│   └── index.html                      # Main 3-column dashboard template
├── static/
│   ├── css/style.css                   # Dashboard styling (glassmorphism dark theme)
│   ├── js/dashboard.js                 # Live polling, Chart.js, Plot Map, i18n & AI integration
│   └── img/
│       ├── usm_logo.png                # USM APEX branding logo
│       ├── crops/                      # Custom SVG illustrations for 9 crop profiles
│       └── plots/                      # Aerial crop visuals for the 8-Zone Plot Map
└── terrapod_esp32_firmware/
    └── terrapod_esp32_firmware.ino     # All-in-one ESP32 sensor + OLED + Wi-Fi + cloud firmware
```

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/MrHafizWilliams/TerraPod-Precision-Agriculture-AI-Dashboard.git
cd TerraPod-Precision-Agriculture-AI-Dashboard
```

### 2. Set Up Python Environment & Install Dependencies
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m pip install pyserial
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```env
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_APPS_SCRIPT_URL=your_google_apps_script_web_app_url
PORT=5000
```

### 4. Run the Dashboard
```powershell
python app.py
```
Open your browser and go to: **`http://127.0.0.1:5000`**

### 5. Connect the ESP32
1. Open `terrapod_esp32_firmware/terrapod_esp32_firmware.ino` in Arduino IDE.
2. Install required libraries via Library Manager: `OneWire`, `DallasTemperature`, `Adafruit GFX Library`, `Adafruit SSD1306`, `DHT sensor library`, `Adafruit Unified Sensor`.
3. Update `WIFI_SSID`, `WIFI_PASSWORD`, and `CLOUD_ENDPOINT_URL` (your PC's LAN IP) if streaming over Wi-Fi, then upload to the ESP32.
4. **USB Auto-Sync:** Simply leave the ESP32 plugged into USB (`COM4`) and close the Arduino Serial Monitor — `app.py` automatically detects and streams live readings to the dashboard. Alternatively, run `python serial_bridge.py COM4` separately.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Renders the TerraPod web dashboard |
| `GET` | `/api/data` | Returns the latest sensor reading and recent 20-record history |
| `GET` / `POST` | `/api/device/ingest` | Health check (`GET`) or ingests live ESP32 JSON telemetry (`POST`) |
| `POST` | `/api/recommend` | Runs Groq LLM agronomic analysis on live or custom sensor records |
| `GET` | `/api/export-csv` | Downloads recorded telemetry as `terrapod_sensor_telemetry.csv` |

---

## 👥 Research Team (Makers USM)

- **Project Leader:** Dr. Azman
- **Dashboard (UI/UX) Developer:** Muhammad Zulhafiz Zulhisham
- **AI Engineer:** Zameer Ahmad
