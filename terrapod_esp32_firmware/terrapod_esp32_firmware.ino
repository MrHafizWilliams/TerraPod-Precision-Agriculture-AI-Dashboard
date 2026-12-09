/*
 * TerraPod - AI-Assisted Agricultural Soil Study & Analytics System
 * Firmware - Week 2 (WiFi + Sensors + NPK + DHT11 + OLED + Flask + Google Sheets)
 * Single-file version (all-in-one .ino, no separate tabs)
 *
 * Board: ESP32 NodeMCU-32S (38-pin)
 * Arduino IDE Board setting: "ESP32 Dev Module"
 *
 * Required libraries (Library Manager):
 *   - OneWire
 *   - DallasTemperature
 *   - Adafruit GFX Library
 *   - Adafruit SSD1306   <- driver for SSD1306 OLED (128x64, I2C-only)
 *   - DHT sensor library (by Adafruit)      <- NEW for DHT11
 *   - Adafruit Unified Sensor               <- NEW, dependency of the DHT lib
 *   NOTE: NPK sensor uses HardwareSerial (UART2), HTTPClient, and
 *   WiFiClientSecure all ship built-in with the ESP32 core - no extra
 *   library installs needed for any of it.
 *
 * STATUS OF THIS FIRMWARE:
 *   [x] WiFi connect (STA mode) with non-blocking retry
 *   [x] DS18B20 temperature reading
 *   [x] DHT11 air temperature + humidity reading   <- NEW
 *   [x] Water level analog reading (on safe ADC1 pin - GPIO34)
 *   [x] OLED live status display (SSD1306 driver)
 *   [x] Relay/pump manual dose function
 *   [x] NPK sensor        - RS485/Modbus RTU via MAX485 on UART2 (GPIO16/17)
 *                           base register 0x0000, 3 holding regs (N/P/K),
 *                           CRC16-validated response
 *   [x] Flask Real-Time Cloud Sync    - HTTP POST every 3 minutes
 *   [x] Google Sheets Cloud Sync      - HTTPS POST to Apps Script Web App,
 *                                       same 3-minute cadence
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <Wire.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <HardwareSerial.h>
#include <DHT.h>            // NEW

// ================= WI-FI CREDENTIALS =================
#define WIFI_SSID     "hafizwilliams"
#define WIFI_PASSWORD "hafiz200801"

// ================= FLASK CLOUD SYNC =================
#define ENABLE_CLOUD_SYNC   true    // POST to your Flask AI Dashboard
#define CLOUD_ENDPOINT_URL  "http://10.212.43.121:5000/api/device/ingest"

// ================= GOOGLE SHEETS CLOUD SYNC =================
#define ENABLE_SHEETS_SYNC  true    // POST to your Apps Script Web App
// TODO: replace with YOUR deployed Web App URL (ends in /exec) - see
// deployment steps below, you don't have this yet until you deploy.
#define GOOGLE_SHEETS_SCRIPT_URL "https://script.google.com/macros/s/AKfycbwUoBhTXrSTJHUvkAlwklFgxSnimbWvID0D4LeNbAps7clkJUij18SxumJTR5QGEYWlDA/exec"

// Separate cloud sync intervals so the Flask dashboard updates in real time
// while Google Sheets logs cleanly every 3 minutes.
#define FLASK_INTERVAL_MS   3000UL       // send live reading to Flask every 3 seconds
#define SHEETS_INTERVAL_MS  180000UL     // append row to Google Sheets every 3 minutes

// ================= PIN MAP =================
#define PIN_WATER_LEVEL   34    // ADC1_CH6, safe alongside WiFi
#define PIN_DS18B20        4    // OneWire digital - needs 4.7k pull-up to 3.3V
#define PIN_OLED_SDA       5    // custom I2C data
#define PIN_OLED_SCL      18    // custom I2C clock
#define PIN_RELAY_PUMP    13    // digital output
#define RELAY_ACTIVE_LOW  true  // LOW = ON for 1-channel relay module

// NPK probe (RS485 -> MAX485 / Auto-Direction RS485 -> UART2)
#define PIN_NPK_RX        16    // ESP32 UART2 RX <- RS485 RO / RXD
#define PIN_NPK_TX        17    // ESP32 UART2 TX -> RS485 DI / TXD
// Set PIN_NPK_DE_RE to the GPIO wired to DE+RE if using a manual blue MAX485 module
// (e.g., 25). Leave as -1 ONLY if using a 4-pin auto-direction RS485-to-TTL module.
#define PIN_NPK_DE_RE     -1

// DHT11 / DHT22 (air temp + humidity) - uses ESP32-native microsecond timing
#define DHTPIN             14   // needs 4.7k-10k pull-up to 3.3V on DATA line
#define DHTTYPE           DHT11

// ================= WATER LEVEL CALIBRATION =================
#define WATER_LEVEL_DRY_RAW   0
#define WATER_LEVEL_WET_RAW   4095

// ================= NPK SENSOR (RS485 / Modbus RTU) =================
#define HAS_NPK_SENSOR       true
#define NPK_BAUD             4800
#define NPK_SLAVE_ID          0x01
#define NPK_REG_START        0x0000
#define NPK_REG_COUNT           3
#define NPK_RESPONSE_LEN        11
#define NPK_READ_TIMEOUT_MS   1000UL

// ================= OLED DISPLAY =================
#define OLED_IS_SH1106     false
#define OLED_WIDTH         128
#define OLED_HEIGHT         64
#define OLED_I2C_ADDRESS  0x3C

// ================= PUMP DOSING =================
#define PUMP_DOSE_DURATION_MS 5000UL

// ================= OLED LIBRARY (conditional) =================
#if OLED_IS_SH1106
  #include <Adafruit_SH110X.h>
  Adafruit_SH1106G display(OLED_WIDTH, OLED_HEIGHT, &Wire, -1);
  #define DISPLAY_COLOR SH110X_WHITE
#else
  #include <Adafruit_SSD1306.h>
  Adafruit_SSD1306 display(OLED_WIDTH, OLED_HEIGHT, &Wire, -1);
  #define DISPLAY_COLOR SSD1306_WHITE
#endif

// ================= SENSOR OBJECTS =================
OneWire oneWire(PIN_DS18B20);
DallasTemperature tempSensor(&oneWire);

HardwareSerial npkSerial(2);

portMUX_TYPE dhtMux = portMUX_INITIALIZER_UNLOCKED;

const byte NPK_QUERY_CMD[] = { NPK_SLAVE_ID, 0x03, 0x00, 0x00, 0x00, 0x03, 0x05, 0xCB };

struct SoilReading {
  float temperature;
  int   waterLevel;
  int   waterLevelPercent;
  float nitrogen;
  float phosphorous;
  float potassium;
  bool  tempValid;
  bool  npkValid;
  float airTemperature;   // NEW - from DHT11
  float humidity;         // NEW - from DHT11
  bool  dhtValid;         // NEW
};

bool displayReady = false;
unsigned long lastReadingMs = 0;
unsigned long lastFlaskSyncMs = 0;
unsigned long lastSheetsSyncMs = 0;
unsigned long lastWifiRetryMs = 0;
bool hasSentFlask = false;
bool hasSentSheets = false;
const unsigned long READING_INTERVAL_MS = 3000UL;
const unsigned long WIFI_RETRY_INTERVAL_MS = 30000UL;

// ================= SENSOR FUNCTIONS =================

void sensorsInit() {
  tempSensor.begin();
  analogReadResolution(12);
  pinMode(DHTPIN, INPUT_PULLUP); // ESP32-native DHT11/DHT22 reader

  if (HAS_NPK_SENSOR) {
    if (PIN_NPK_DE_RE >= 0) {
      pinMode(PIN_NPK_DE_RE, OUTPUT);
      digitalWrite(PIN_NPK_DE_RE, LOW); // default to RS485 receive mode
    }
    npkSerial.begin(NPK_BAUD, SERIAL_8N1, PIN_NPK_RX, PIN_NPK_TX);
    Serial.print(F("[NPK] UART2 initialized at "));
    Serial.print(NPK_BAUD);
    Serial.print(F(" baud (GPIO16 RX / GPIO17 TX, DE/RE="));
    Serial.print(PIN_NPK_DE_RE);
    Serial.println(F(")"));
  }
}

float readTemperature() {
  tempSensor.requestTemperatures();
  return tempSensor.getTempCByIndex(0);
}

// Microsecond-accurate pulse wait helper for ESP32-native DHT11/DHT22 reading
static inline int dhtWaitLevel(int targetState, unsigned long timeoutUs) {
  unsigned long start = micros();
  while (digitalRead(DHTPIN) != targetState) {
    if ((micros() - start) >= timeoutUs) return -1;
  }
  return (int)(micros() - start);
}

// ESP32-native DHT11/DHT22 reader: avoids Adafruit DHT library's ESP32 Core 3.x
// pullTime/cycle-count timing failures and reports exact hardware diagnostics.
bool readDHT(float &airTemp, float &humidity) {
  airTemp = NAN;
  humidity = NAN;

  pinMode(DHTPIN, INPUT_PULLUP);
  delayMicroseconds(50);
  if (digitalRead(DHTPIN) == LOW) {
    delay(2);
    if (digitalRead(DHTPIN) == LOW) {
      Serial.println(F("[DHT11] Line stuck LOW on GPIO14 (0V) - check pull-up resistor, VCC/GND, or swapped pins"));
      return false;
    }
  }

  // Send >=18ms LOW start signal (20ms works for both DHT11 and DHT22)
  pinMode(DHTPIN, OUTPUT);
  digitalWrite(DHTPIN, LOW);
  delay(20);

  uint8_t data[5] = {0, 0, 0, 0, 0};
  int failStage = 0;
  int failBit = -1;

  portENTER_CRITICAL(&dhtMux);
  pinMode(DHTPIN, INPUT_PULLUP);

  // Wait for pull-up HIGH -> sensor 80us LOW ACK -> 80us HIGH ACK -> bit 0 LOW
  if (dhtWaitLevel(HIGH, 120) < 0) {
    failStage = 1;
  } else if (dhtWaitLevel(LOW, 120) < 0) {
    failStage = 2;
  } else if (dhtWaitLevel(HIGH, 150) < 0) {
    failStage = 3;
  } else if (dhtWaitLevel(LOW, 150) < 0) {
    failStage = 4;
  } else {
    for (int i = 0; i < 40; i++) {
      if (dhtWaitLevel(HIGH, 120) < 0) {
        failStage = 5;
        failBit = i;
        break;
      }
      int highUs = dhtWaitLevel(LOW, 120);
      if (highUs < 0) {
        failStage = 6;
        failBit = i;
        break;
      }
      data[i / 8] <<= 1;
      if (highUs > 45) {
        data[i / 8] |= 1;
      }
    }
  }
  portEXIT_CRITICAL(&dhtMux);

  if (failStage != 0) {
    if (failStage == 1) {
      Serial.println(F("[DHT11] Line failed to rise HIGH after start - missing pull-up resistor or shorted DATA"));
    } else if (failStage == 2) {
      Serial.println(F("[DHT11] No ACK from sensor on GPIO14 - check DATA is on GPIO14, VCC=3.3V/5V, GND connected"));
    } else if (failStage == 3 || failStage == 4) {
      Serial.print(F("[DHT11] Incomplete ACK (stage "));
      Serial.print(failStage);
      Serial.println(F(") - check pull-up resistor and power"));
    } else {
      Serial.print(F("[DHT11] Timeout reading bit "));
      Serial.print(failBit);
      Serial.println(F("/40 - weak pull-up or loose wire"));
    }
    return false;
  }

  uint8_t checksum = (uint8_t)(data[0] + data[1] + data[2] + data[3]);
  if (checksum != data[4]) {
    Serial.print(F("[DHT11] Checksum mismatch HEX: "));
    for (int i = 0; i < 5; i++) {
      if (data[i] < 0x10) Serial.print(F("0"));
      Serial.print(data[i], HEX);
      Serial.print(F(" "));
    }
    Serial.println();
    return false;
  }

  // Decode DHT11 or auto-detect DHT22 (DHT22 uses 16-bit tenths so data[1] or data[3] > 9)
  bool isDHT22 = (DHTTYPE == DHT22) || (data[1] > 9) || (data[3] > 9);
  if (isDHT22) {
    humidity = (((uint16_t)data[0] << 8) | data[1]) * 0.1f;
    uint16_t rawT = (((uint16_t)(data[2] & 0x7F) << 8) | data[3]);
    airTemp = rawT * 0.1f;
    if (data[2] & 0x80) airTemp = -airTemp;
  } else {
    humidity = data[0] + (data[1] * 0.1f);
    airTemp = (data[2] & 0x7F) + ((data[3] & 0x0F) * 0.1f);
    if (data[2] & 0x80) airTemp = -airTemp;
  }
  return true;
}

int readWaterLevel() {
  long sum = 0;
  const int samples = 8;
  for (int i = 0; i < samples; i++) {
    sum += analogRead(PIN_WATER_LEVEL);
    delayMicroseconds(200);
  }
  return sum / samples;
}

int waterRawToPercent(int raw) {
  int lo = min(WATER_LEVEL_DRY_RAW, WATER_LEVEL_WET_RAW);
  int hi = max(WATER_LEVEL_DRY_RAW, WATER_LEVEL_WET_RAW);
  int clamped = constrain(raw, lo, hi);
  return map(clamped, WATER_LEVEL_DRY_RAW, WATER_LEVEL_WET_RAW, 0, 100);
}

uint16_t modbusCRC16(const byte *buf, int len) {
  uint16_t crc = 0xFFFF;
  for (int pos = 0; pos < len; pos++) {
    crc ^= (uint16_t)buf[pos];
    for (int i = 8; i != 0; i--) {
      if ((crc & 0x0001) != 0) {
        crc >>= 1;
        crc ^= 0xA001;
      } else {
        crc >>= 1;
      }
    }
  }
  return crc;
}

bool readNPK(float &n, float &p, float &k) {
  n = -1; p = -1; k = -1;
  if (!HAS_NPK_SENSOR) return false;

  while (npkSerial.available()) { npkSerial.read(); }

  if (PIN_NPK_DE_RE >= 0) {
    digitalWrite(PIN_NPK_DE_RE, HIGH); // enable RS485 transmit
    delayMicroseconds(200);
  }
  npkSerial.write(NPK_QUERY_CMD, sizeof(NPK_QUERY_CMD));
  npkSerial.flush();
  if (PIN_NPK_DE_RE >= 0) {
    delayMicroseconds(500);            // wait for final stop bit
    digitalWrite(PIN_NPK_DE_RE, LOW);  // switch back to RS485 receive
  }

  byte response[NPK_RESPONSE_LEN] = {0};
  int index = 0;
  unsigned long startTime = millis();

  while ((millis() - startTime) < NPK_READ_TIMEOUT_MS && index < NPK_RESPONSE_LEN) {
    if (npkSerial.available()) {
      response[index++] = npkSerial.read();
    } else {
      delay(1);
    }
  }

  if (index < NPK_RESPONSE_LEN) {
    Serial.print(F("[NPK] Timed out (got "));
    Serial.print(index);
    Serial.print(F("/"));
    Serial.print(NPK_RESPONSE_LEN);
    Serial.print(F(" bytes)"));
    if (index > 0) {
      Serial.print(F(" HEX:"));
      for (int i = 0; i < index; i++) {
        Serial.print(F(" "));
        if (response[i] < 0x10) Serial.print(F("0"));
        Serial.print(response[i], HEX);
      }
    }
    Serial.println(F(" - check 5V-12V power, common GND, A/B wires, RX/TX, or PIN_NPK_DE_RE"));
    return false;
  }
  if (response[0] != NPK_SLAVE_ID || response[1] != 0x03 || response[2] != 0x06) {
    Serial.print(F("[NPK] Unexpected response header HEX:"));
    for (int i = 0; i < NPK_RESPONSE_LEN; i++) {
      Serial.print(F(" "));
      if (response[i] < 0x10) Serial.print(F("0"));
      Serial.print(response[i], HEX);
    }
    Serial.println();
    return false;
  }

  uint16_t crcCalc = modbusCRC16(response, 9);
  uint16_t crcReceived = response[9] | (response[10] << 8);
  if (crcCalc != crcReceived) {
    Serial.println(F("[NPK] CRC mismatch - discarding frame"));
    return false;
  }

  n = (response[3] << 8) | response[4];
  p = (response[5] << 8) | response[6];
  k = (response[7] << 8) | response[8];
  return true;
}

SoilReading readAllSensors() {
  SoilReading r;
  r.temperature = readTemperature();
  r.tempValid   = (r.temperature > -100 && r.temperature < 85);
  r.waterLevel  = readWaterLevel();
  r.waterLevelPercent = waterRawToPercent(r.waterLevel);
  r.npkValid = readNPK(r.nitrogen, r.phosphorous, r.potassium);
  r.dhtValid = readDHT(r.airTemperature, r.humidity);   // NEW
  return r;
}

// ================= DISPLAY FUNCTIONS =================

void displayInit() {
  Wire.begin(PIN_OLED_SDA, PIN_OLED_SCL);
#if OLED_IS_SH1106
  displayReady = display.begin(OLED_I2C_ADDRESS, true);
#else
  displayReady = display.begin(SSD1306_SWITCHCAPVCC, OLED_I2C_ADDRESS);
#endif
  if (!displayReady) {
    Serial.println(F("[Display] OLED not found - check wiring or I2C address"));
    return;
  }
  display.clearDisplay();
  display.setTextColor(DISPLAY_COLOR);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println(F("TerraPod booting..."));
  display.display();
}

void displayShowReadings(bool wifiConnected, const SoilReading &r) {
  if (!displayReady) return;
  display.clearDisplay();
  display.setTextSize(1);

  display.setCursor(0, 0);
  display.print(F("TerraPod  WiFi:"));
  display.println(wifiConnected ? F("OK") : F("--"));

  display.setCursor(0, 12);
  if (r.tempValid) {
    display.print(F("Soil T: "));
    display.print(r.temperature, 1);
    display.println(F(" C"));
  } else {
    display.println(F("Soil T: sensor err"));
  }

  display.setCursor(0, 22);                 // NEW - DHT11 line
  if (r.dhtValid) {
    display.print(F("Air: "));
    display.print(r.airTemperature, 1);
    display.print(F("C "));
    display.print(r.humidity, 0);
    display.println(F("%"));
  } else {
    display.println(F("Air: sensor err"));
  }

  display.setCursor(0, 34);
  display.print(F("Water: "));
  display.print(r.waterLevelPercent);
  display.println(F("%"));

  display.setCursor(0, 46);
  if (!r.npkValid) {
    display.println(HAS_NPK_SENSOR ? F("NPK: no data") : F("NPK: not installed"));
  } else {
    display.print(F("N:")); display.print(r.nitrogen, 0);
    display.print(F(" P:")); display.print(r.phosphorous, 0);
    display.print(F(" K:")); display.println(r.potassium, 0);
  }

  display.display();
}

// ================= WIFI / PUMP FUNCTIONS =================

void connectWiFi() {
  Serial.print(F("[WiFi] Connecting to "));
  Serial.println(WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  unsigned long startAttempt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttempt < 15000UL) {
    delay(300);
    Serial.print(F("."));
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print(F("[WiFi] Connected. IP: "));
    Serial.println(WiFi.localIP());
  } else {
    Serial.println(F("[WiFi] Failed to connect within 15s - will retry in background"));
  }
}

void triggerWaterDose() {
  Serial.println(F("[Pump] Dosing water..."));
  digitalWrite(PIN_RELAY_PUMP, RELAY_ACTIVE_LOW ? LOW : HIGH);
  delay(PUMP_DOSE_DURATION_MS);
  digitalWrite(PIN_RELAY_PUMP, RELAY_ACTIVE_LOW ? HIGH : LOW);
  Serial.println(F("[Pump] Dose complete"));
}

// ================= CLOUD SYNC FUNCTIONS =================

// Builds one JSON payload and sends it to Flask (every 3s) and Google Sheets (every 3m).
void sendTelemetry(const SoilReading &r) {
  if (WiFi.status() != WL_CONNECTED) return;

  unsigned long now = millis();
  bool dueFlask  = ENABLE_CLOUD_SYNC  && (!hasSentFlask  || (now - lastFlaskSyncMs  >= FLASK_INTERVAL_MS));
  bool dueSheets = ENABLE_SHEETS_SYNC && (!hasSentSheets || (now - lastSheetsSyncMs >= SHEETS_INTERVAL_MS));

  if (!dueFlask && !dueSheets) return;

  String payload = "{";
  payload += "\"temperature\":" + String(r.temperature, 1) + ",";
  payload += "\"tempValid\":" + String(r.tempValid ? "true" : "false") + ",";
  payload += "\"waterLevelPercent\":" + String(r.waterLevelPercent) + ",";
  payload += "\"waterLevelRaw\":" + String(r.waterLevel) + ",";
  payload += "\"npkValid\":" + String(r.npkValid ? "true" : "false") + ",";
  payload += "\"nitrogen\":" + String(r.nitrogen, 0) + ",";
  payload += "\"phosphorous\":" + String(r.phosphorous, 0) + ",";
  payload += "\"potassium\":" + String(r.potassium, 0) + ",";
  payload += "\"dhtValid\":" + String(r.dhtValid ? "true" : "false") + ",";
  payload += "\"airTemperature\":" + String(r.dhtValid ? r.airTemperature : 0.0f, 1) + ",";
  payload += "\"humidity\":" + String(r.dhtValid ? r.humidity : 0.0f, 0) + ",";
  payload += "\"skipBackendSheetsSync\":" + String(ENABLE_SHEETS_SYNC ? "true" : "false");
  payload += "}";

  if (dueFlask) {
    lastFlaskSyncMs = now;
    hasSentFlask = true;
    sendToFlask(payload);
  }
  if (dueSheets) {
    lastSheetsSyncMs = now;
    hasSentSheets = true;
    sendToGoogleSheets(payload);
  }
}

void sendToFlask(const String &payload) {
  HTTPClient http;
  http.begin(CLOUD_ENDPOINT_URL);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);

  int httpCode = http.POST(payload);
  if (httpCode > 0) {
    Serial.print(F("[Flask] Telemetry sent, HTTP "));
    Serial.println(httpCode);
  } else {
    Serial.print(F("[Flask] POST failed: "));
    Serial.println(http.errorToString(httpCode));
  }
  http.end();
}

void sendToGoogleSheets(const String &payload) {
  WiFiClientSecure client;
  client.setInsecure(); // skip cert validation - fine for a prototype;
                         // Google's cert chain rotates and pinning isn't practical here

  HTTPClient https;
  // Apps Script Web Apps 302-redirect the actual POST target - without
  // this, the request silently goes nowhere useful.
  https.setFollowRedirects(HTTPC_FORCE_FOLLOW_REDIRECTS);
  https.begin(client, GOOGLE_SHEETS_SCRIPT_URL);
  https.addHeader("Content-Type", "application/json");
  https.setTimeout(10000); // Apps Script cold starts can be slow

  int httpCode = https.POST(payload);
  if (httpCode > 0) {
    Serial.print(F("[Sheets] Row appended, HTTP "));
    Serial.println(httpCode);
  } else {
    Serial.print(F("[Sheets] POST failed: "));
    Serial.println(https.errorToString(httpCode));
  }
  https.end();
}

// ================= MAIN SKETCH =================

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println(F("\n=== TerraPod Firmware ==="));

  pinMode(PIN_RELAY_PUMP, OUTPUT);
  digitalWrite(PIN_RELAY_PUMP, RELAY_ACTIVE_LOW ? HIGH : LOW);

  sensorsInit();
  displayInit();
  connectWiFi();
  lastWifiRetryMs = millis();
  delay(2000); // allow DHT11 & sensors to stabilize after power-on
}

void loop() {
  if (WiFi.status() != WL_CONNECTED && millis() - lastWifiRetryMs >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryMs = millis();
    connectWiFi();
  }

  if (millis() - lastReadingMs >= READING_INTERVAL_MS) {
    lastReadingMs = millis();

    SoilReading r = readAllSensors();

    Serial.print(F("[Sensors] Temp raw: "));
    Serial.print(r.temperature, 2);
    Serial.print(F(" C ("));
    Serial.print(r.tempValid ? F("OK") : F("ERR"));
    Serial.print(F(") | Water: "));
    Serial.print(r.waterLevelPercent);
    Serial.print(F("% (raw "));
    Serial.print(r.waterLevel);
    Serial.print(F(") | NPK: "));
    if (r.npkValid) {
      Serial.print(r.nitrogen, 0);
      Serial.print(F("/"));
      Serial.print(r.phosphorous, 0);
      Serial.print(F("/"));
      Serial.print(r.potassium, 0);
      Serial.print(F(" mg/kg (N/P/K)"));
    } else {
      Serial.print(F("no data"));
    }
    Serial.print(F(" | DHT11: "));                 // NEW
    if (r.dhtValid) {
      Serial.print(r.airTemperature, 1);
      Serial.print(F("C, "));
      Serial.print(r.humidity, 0);
      Serial.println(F("% RH"));
    } else {
      Serial.println(F("no data"));
    }

    displayShowReadings(WiFi.status() == WL_CONNECTED, r);
    sendTelemetry(r); // Flask every 3s, Google Sheets every 3 min
  }
}