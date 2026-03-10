/*
 * BlueCarbon Registry IoT Sensor Node
 * ESP8266 + GPS Antenna + Environmental Sensors
 * 
 * Features:
 * - GPS location tracking (1570-1610MHz antenna)
 * - Environmental sensors (temperature, humidity, soil moisture, pH)
 * - WiFi connectivity
 * - Battery monitoring
 * - Data transmission to backend API
 * 
 * Hardware:
 * - NodeMCU ESP8266 LoLin V3
 * - GPS Antenna 1570-1610MHz
 * - DHT22 Temperature/Humidity sensor
 * - Soil moisture sensor
 * - pH sensor
 * - Battery voltage divider
 */

#include <ESP8266WiFi.h>
#include <WiFiClient.h>
#include <ESP8266HTTPClient.h>
#include <ArduinoJson.h>
#include <SoftwareSerial.h>
#include <TinyGPS++.h>
#include <DHT.h>

// WiFi Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Backend API Configuration
const char* serverUrl = "http://YOUR_SERVER_IP:5000/api/iot";
const char* deviceId = "ESP8266_001"; // Unique device identifier
const char* projectId = "00000000-0000-0000-0000-000000000001"; // Your project ID

// Hardware Pins
#define GPS_RX_PIN 4
#define GPS_TX_PIN 5
#define DHT_PIN 2
#define SOIL_MOISTURE_PIN A0
#define PH_PIN A1
#define BATTERY_PIN A2
#define LED_PIN 16

// Sensor Types
#define DHT_TYPE DHT22

// Initialize objects
SoftwareSerial gpsSerial(GPS_RX_PIN, GPS_TX_PIN);
TinyGPSPlus gps;
DHT dht(DHT_PIN, DHT_TYPE);
WiFiClient client;
HTTPClient http;

// Global variables
unsigned long lastReadingTime = 0;
unsigned long lastTransmissionTime = 0;
const unsigned long READING_INTERVAL = 30000; // 30 seconds
const unsigned long TRANSMISSION_INTERVAL = 300000; // 5 minutes
bool gpsReady = false;
float lastLatitude = 0.0;
float lastLongitude = 0.0;
float lastAltitude = 0.0;

// Data structures
struct SensorData {
  float temperature;
  float humidity;
  float soilMoisture;
  float ph;
  float batteryLevel;
  float latitude;
  float longitude;
  float altitude;
  float accuracy;
  int signalStrength;
  unsigned long timestamp;
};

void setup() {
  Serial.begin(115200);
  gpsSerial.begin(9600);
  dht.begin();
  
  pinMode(LED_PIN, OUTPUT);
  pinMode(SOIL_MOISTURE_PIN, INPUT);
  pinMode(PH_PIN, INPUT);
  pinMode(BATTERY_PIN, INPUT);
  
  digitalWrite(LED_PIN, LOW);
  
  Serial.println("BlueCarbon IoT Sensor Node Starting...");
  
  // Connect to WiFi
  connectToWiFi();
  
  // Register sensor with backend
  registerSensor();
  
  Serial.println("Setup complete!");
}

void loop() {
  // Update GPS data
  updateGPS();
  
  // Check if it's time for a reading
  if (millis() - lastReadingTime >= READING_INTERVAL) {
    SensorData data = collectSensorData();
    storeReading(data);
    lastReadingTime = millis();
  }
  
  // Check if it's time to transmit data
  if (millis() - lastTransmissionTime >= TRANSMISSION_INTERVAL) {
    transmitStoredReadings();
    lastTransmissionTime = millis();
  }
  
  // Blink LED to show activity
  digitalWrite(LED_PIN, !digitalRead(LED_PIN));
  delay(1000);
}

void connectToWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.print("Connected! IP address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println();
    Serial.println("WiFi connection failed!");
  }
}

void updateGPS() {
  while (gpsSerial.available() > 0) {
    if (gps.encode(gpsSerial.read())) {
      if (gps.location.isValid()) {
        lastLatitude = gps.location.lat();
        lastLongitude = gps.location.lng();
        lastAltitude = gps.altitude.meters();
        gpsReady = true;
        
        Serial.print("GPS: ");
        Serial.print(lastLatitude, 6);
        Serial.print(", ");
        Serial.print(lastLongitude, 6);
        Serial.print(", Alt: ");
        Serial.println(lastAltitude, 2);
      }
    }
  }
}

SensorData collectSensorData() {
  SensorData data;
  
  // Temperature and Humidity
  data.temperature = dht.readTemperature();
  data.humidity = dht.readHumidity();
  
  // Soil Moisture (0-1023, convert to percentage)
  int soilRaw = analogRead(SOIL_MOISTURE_PIN);
  data.soilMoisture = map(soilRaw, 0, 1023, 0, 100);
  
  // pH (0-1023, convert to 0-14 scale)
  int phRaw = analogRead(PH_PIN);
  data.ph = map(phRaw, 0, 1023, 0, 140) / 10.0;
  
  // Battery Level (voltage divider)
  int batteryRaw = analogRead(BATTERY_PIN);
  float batteryVoltage = (batteryRaw / 1023.0) * 3.3 * 2; // Assuming 2:1 voltage divider
  data.batteryLevel = map(batteryVoltage * 100, 300, 420, 0, 100); // 3.0V to 4.2V range
  
  // GPS Data
  data.latitude = lastLatitude;
  data.longitude = lastLongitude;
  data.altitude = lastAltitude;
  data.accuracy = gps.hdop.value() / 100.0; // Convert to meters
  
  // WiFi Signal Strength
  data.signalStrength = WiFi.RSSI();
  
  // Timestamp
  data.timestamp = millis();
  
  return data;
}

void storeReading(SensorData data) {
  // In a real implementation, you might store this in EEPROM or SPIFFS
  // For now, we'll just log it
  Serial.println("=== Sensor Reading ===");
  Serial.print("Temperature: "); Serial.print(data.temperature); Serial.println("°C");
  Serial.print("Humidity: "); Serial.print(data.humidity); Serial.println("%");
  Serial.print("Soil Moisture: "); Serial.print(data.soilMoisture); Serial.println("%");
  Serial.print("pH: "); Serial.println(data.ph);
  Serial.print("Battery: "); Serial.print(data.batteryLevel); Serial.println("%");
  Serial.print("GPS: "); Serial.print(data.latitude, 6); Serial.print(", "); Serial.println(data.longitude, 6);
  Serial.print("Signal: "); Serial.print(data.signalStrength); Serial.println(" dBm");
  Serial.println("=====================");
}

void registerSensor() {
  if (WiFi.status() != WL_CONNECTED) return;
  
  http.begin(client, String(serverUrl) + "/sensors/register");
  http.addHeader("Content-Type", "application/json");
  
  DynamicJsonDocument doc(1024);
  doc["project_id"] = projectId;
  doc["device_id"] = deviceId;
  doc["device_name"] = "BlueCarbon Sensor Node";
  doc["sensor_type"] = "environmental";
  doc["location_name"] = "Field Station";
  doc["latitude"] = lastLatitude;
  doc["longitude"] = lastLongitude;
  doc["elevation"] = lastAltitude;
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.println("Sensor registered successfully!");
    Serial.println("Response: " + response);
  } else {
    Serial.print("Registration failed. Error code: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}

void transmitStoredReadings() {
  if (WiFi.status() != WL_CONNECTED) return;
  
  // Collect current reading
  SensorData data = collectSensorData();
  
  http.begin(client, String(serverUrl) + "/readings/bulk");
  http.addHeader("Content-Type", "application/json");
  
  DynamicJsonDocument doc(2048);
  doc["readings"][0]["sensor_id"] = "00000000-0000-0000-0000-000000000001"; // You'll get this from registration
  doc["readings"][0]["device_id"] = deviceId;
  doc["readings"][0]["reading_type"] = "temperature";
  doc["readings"][0]["value"] = data.temperature;
  doc["readings"][0]["unit"] = "celsius";
  doc["readings"][0]["latitude"] = data.latitude;
  doc["readings"][0]["longitude"] = data.longitude;
  doc["readings"][0]["altitude"] = data.altitude;
  doc["readings"][0]["accuracy"] = data.accuracy;
  doc["readings"][0]["signal_strength"] = data.signalStrength;
  doc["readings"][0]["battery_level"] = data.batteryLevel;
  doc["readings"][0]["reading_timestamp"] = data.timestamp;
  
  doc["readings"][1]["sensor_id"] = "00000000-0000-0000-0000-000000000001";
  doc["readings"][1]["device_id"] = deviceId;
  doc["readings"][1]["reading_type"] = "humidity";
  doc["readings"][1]["value"] = data.humidity;
  doc["readings"][1]["unit"] = "percent";
  doc["readings"][1]["latitude"] = data.latitude;
  doc["readings"][1]["longitude"] = data.longitude;
  doc["readings"][1]["altitude"] = data.altitude;
  doc["readings"][1]["accuracy"] = data.accuracy;
  doc["readings"][1]["signal_strength"] = data.signalStrength;
  doc["readings"][1]["battery_level"] = data.batteryLevel;
  doc["readings"][1]["reading_timestamp"] = data.timestamp;
  
  doc["readings"][2]["sensor_id"] = "00000000-0000-0000-0000-000000000001";
  doc["readings"][2]["device_id"] = deviceId;
  doc["readings"][2]["reading_type"] = "soil_moisture";
  doc["readings"][2]["value"] = data.soilMoisture;
  doc["readings"][2]["unit"] = "percent";
  doc["readings"][2]["latitude"] = data.latitude;
  doc["readings"][2]["longitude"] = data.longitude;
  doc["readings"][2]["altitude"] = data.altitude;
  doc["readings"][2]["accuracy"] = data.accuracy;
  doc["readings"][2]["signal_strength"] = data.signalStrength;
  doc["readings"][2]["battery_level"] = data.batteryLevel;
  doc["readings"][2]["reading_timestamp"] = data.timestamp;
  
  doc["readings"][3]["sensor_id"] = "00000000-0000-0000-0000-000000000001";
  doc["readings"][3]["device_id"] = deviceId;
  doc["readings"][3]["reading_type"] = "ph";
  doc["readings"][3]["value"] = data.ph;
  doc["readings"][3]["unit"] = "ph";
  doc["readings"][3]["latitude"] = data.latitude;
  doc["readings"][3]["longitude"] = data.longitude;
  doc["readings"][3]["altitude"] = data.altitude;
  doc["readings"][3]["accuracy"] = data.accuracy;
  doc["readings"][3]["signal_strength"] = data.signalStrength;
  doc["readings"][3]["battery_level"] = data.batteryLevel;
  doc["readings"][3]["reading_timestamp"] = data.timestamp;
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.println("Data transmitted successfully!");
    Serial.println("Response: " + response);
  } else {
    Serial.print("Transmission failed. Error code: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}
