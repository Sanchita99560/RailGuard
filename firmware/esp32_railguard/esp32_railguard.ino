
#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <TinyGPSPlus.h>
#include <math.h>

// ========== WIFI SETTINGS ==========
const char* WIFI_SSID = "Galaxy A30s28D4";
const char* WIFI_PASSWORD = "000011111";

// Replace with your laptop IPv4 address and backend port.
// Example: http://192.168.1.5:3000/api/telemetry

const char* API_URL =
  "http://192.168.211.170:3000/api/telemetry";


// ========== SENSOR PINS ==========
#define IR_LEFT   19
#define IR_RIGHT  23
  
#define TRIG_PIN   5
#define ECHO_PIN  18

#define SDA_PIN   21
#define SCL_PIN   22

// GPS module TX -> ESP32 GPIO16
// GPS module RX -> ESP32 GPIO17
#define GPS_RX    16
#define GPS_TX    17

// ========== L298N PINS ==========
#define ENA 25
#define IN1 13
#define IN2 14

#define ENB 26
#define IN3 27
#define IN4 32

// ========== SETTINGS ==========
const int MOTOR_SPEED = 102;  // Approximately 40%
const float OBSTACLE_LIMIT_CM = 20.0;
const float VIBRATION_LIMIT_G = 0.45;

// Your IR sensors read HIGH on normal track
const int GAP_ACTIVE = LOW;

const int MPU_ADDR = 0x68;

// ========== GLOBALS ==========
TinyGPSPlus gps;
HardwareSerial GPSSerial(2);

float distanceCm = -1;
float baselineG = 1.0;
float vibrationDeltaG = 0;

bool mpuOK = false;
bool leftGap = false;
bool rightGap = false;
bool obstacle = false;
bool vibration = false;

bool motorStopped = true;

int leftLowCount = 0;
int rightLowCount = 0;

unsigned long lastTelemetry = 0;
unsigned long lastPrint = 0;
unsigned long lastDistanceRead = 0;

const unsigned long TELEMETRY_INTERVAL = 1000;

// ========== MPU6050 HELPERS ==========
bool mpuWrite(byte reg, byte value) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(reg);
  Wire.write(value);
  return Wire.endTransmission() == 0;
}

bool mpuReadAccel(float &ax, float &ay, float &az) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B);

  if (Wire.endTransmission(false) != 0) {
    return false;
  }

  if (Wire.requestFrom(MPU_ADDR, 6) != 6) {
    return false;
  }

  int16_t x = (Wire.read() << 8) | Wire.read();
  int16_t y = (Wire.read() << 8) | Wire.read();
  int16_t z = (Wire.read() << 8) | Wire.read();

  // Default accelerometer range: +/-2 g
  ax = x / 16384.0;
  ay = y / 16384.0;
  az = z / 16384.0;

  return true;
}

bool initialiseMPU() {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x75);  // WHO_AM_I register

  if (Wire.endTransmission(false) != 0) {
    return false;
  }

  if (Wire.requestFrom(MPU_ADDR, 1) != 1) {
    return false;
  }

  byte id = Wire.read();

  if (id != 0x68 && id != 0x69) {
    return false;
  }

  // Wake up MPU6050
  if (!mpuWrite(0x6B, 0x00)) {
    return false;
  }

  // Accelerometer +/-2g
  if (!mpuWrite(0x1C, 0x00)) {
    return false;
  }

  delay(100);
  return true;
}

bool calibrateMPU() {
  float sum = 0;
  int validSamples = 0;

  Serial.println("Keep the car still: calibrating MPU6050...");

  for (int i = 0; i < 50; i++) {
    float ax, ay, az;

    if (mpuReadAccel(ax, ay, az)) {
      sum += sqrtf(ax * ax + ay * ay + az * az);
      validSamples++;
    }

    delay(20);
  }

  if (validSamples < 45) {
    return false;
  }

  baselineG = sum / validSamples;
  Serial.print("MPU baseline (g): ");
  Serial.println(baselineG, 3);

  return true;
}

// ========== MOTORS ==========
void stopMotors() {
  ledcWrite(0, 0);
  ledcWrite(1, 0);

  digitalWrite(IN1, LOW);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, LOW);

  motorStopped = true;
}

void runMotors() {
  // Left motor forward
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);

  // Right motor direction is reversed for your wiring
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);

  ledcWrite(0, MOTOR_SPEED);
  ledcWrite(1, MOTOR_SPEED);

  motorStopped = false;
}

// ========== IR GAP SENSORS ==========
void readGapSensors() {
  int leftValue = digitalRead(IR_LEFT);
  int rightValue = digitalRead(IR_RIGHT);

  // Three consecutive LOW readings confirm a gap.
  if (leftValue == GAP_ACTIVE) {
    if (leftLowCount < 3) leftLowCount++;
  } else {
    leftLowCount = 0;
  }

  if (rightValue == GAP_ACTIVE) {
    if (rightLowCount < 3) rightLowCount++;
  } else {
    rightLowCount = 0;
  }

  leftGap = (leftLowCount >= 3);
  rightGap = (rightLowCount >= 3);
}

// ========== ULTRASONIC SENSOR ==========
float readDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(3);

  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  unsigned long duration =
    pulseIn(ECHO_PIN, HIGH, 30000);

  if (duration == 0) {
    return -1;  // No valid echo
  }

  return duration * 0.0343 / 2.0;
}

void readObstacle() {
  if (millis() - lastDistanceRead < 100) {
    return;
  }

  lastDistanceRead = millis();
  distanceCm = readDistance();

  // Fail-safe: invalid readings also stop the car.
  obstacle = (distanceCm < 0 ||
              distanceCm <= OBSTACLE_LIMIT_CM);
}

// ========== VIBRATION ==========
void readVibration() {
  float ax, ay, az;

  if (!mpuReadAccel(ax, ay, az)) {
    mpuOK = false;
    vibration = false;
    return;
  }

  mpuOK = true;

  float magnitude = sqrtf(ax * ax + ay * ay + az * az);
  vibrationDeltaG = fabsf(magnitude - baselineG);

  vibration = vibrationDeltaG >= VIBRATION_LIMIT_G;
}

// ========== GPS ==========
void readGPS() {
  while (GPSSerial.available()) {
    gps.encode(GPSSerial.read());
  }
}

// ========== WEBSITE TELEMETRY ==========
void sendTelemetry() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Wi-Fi disconnected; telemetry not sent.");
    return;
  }

  HTTPClient http;
  http.setTimeout(2000);

  if (!http.begin(API_URL)) {
    Serial.println("Cannot start HTTP request.");
    return;
  }

  http.addHeader("Content-Type", "application/json");

  String json = "{";

  json += "\"leftGap\":";
  json += (leftGap ? "true" : "false");

  json += ",\"rightGap\":";
  json += (rightGap ? "true" : "false");

  json += ",\"distanceCm\":";
  if (distanceCm < 0) json += "null";
  else json += String(distanceCm, 1);

  json += ",\"obstacle\":";
  json += (obstacle ? "true" : "false");

  json += ",\"vibration\":";
  json += (vibration ? "true" : "false");

  json += ",\"vibrationDeltaG\":";
  json += String(vibrationDeltaG, 3);

  json += ",\"mpuOK\":";
  json += (mpuOK ? "true" : "false");

  json += ",\"motors\":";
  json += (motorStopped ? "\"STOPPED\"" : "\"FORWARD\"");

  json += ",\"gpsValid\":";
  json += (gps.location.isValid() ? "true" : "false");

  json += ",\"latitude\":";
  if (gps.location.isValid())
    json += String(gps.location.lat(), 6);
  else
    json += "null";

  json += ",\"longitude\":";
  if (gps.location.isValid())
    json += String(gps.location.lng(), 6);
  else
    json += "null";

  json += "}";

  int responseCode = http.POST(json);

  Serial.print("Website HTTP response: ");
  Serial.println(responseCode);

  http.end();
}

// ========== SETUP ==========
void setup() {
  Serial.begin(115200);
  delay(1000);

  // Sensor pins
  pinMode(IR_LEFT, INPUT);
  pinMode(IR_RIGHT, INPUT);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  // Motor pins
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);

  stopMotors();

  // ESP32 Arduino core 2.0.17 PWM setup
  ledcSetup(0, 1000, 8);
  ledcSetup(1, 1000, 8);
  ledcAttachPin(ENA, 0);
  ledcAttachPin(ENB, 1);

  // I2C / MPU6050
  Wire.begin(SDA_PIN, SCL_PIN);
  mpuOK = initialiseMPU();

  if (mpuOK) {
    mpuOK = calibrateMPU();
  }

  // GPS
  GPSSerial.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);

  // Connect to Wi-Fi without blocking sensor setup forever
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.println("RailGuard starting...");
  Serial.println("Safety: motors remain stopped until checks pass.");

  unsigned long start = millis();

  while (WiFi.status() != WL_CONNECTED &&
         millis() - start < 15000) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("Wi-Fi IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("Wi-Fi not connected. Local sensor checks continue.");
  }
}

// ========== MAIN LOOP ==========
void loop() {
  readGPS();
  readGapSensors();
  readObstacle();
  readVibration();

  // Safety stop: gap, obstacle, vibration or MPU failure.
  bool safetyFault =
    leftGap || rightGap || obstacle ||
    vibration || !mpuOK;

  if (safetyFault) {
    stopMotors();
  } else {
    runMotors();
  }

  // Serial diagnostics
  if (millis() - lastPrint >= 500) {
    lastPrint = millis();

    Serial.print("LeftGap=");
    Serial.print(leftGap);

    Serial.print(" RightGap=");
    Serial.print(rightGap);

    Serial.print(" Distance=");
    Serial.print(distanceCm);

    Serial.print(" Obstacle=");
    Serial.print(obstacle);

    Serial.print(" Vibration=");
    Serial.print(vibration);

    Serial.print(" MPU_OK=");
    Serial.print(mpuOK);

    Serial.print(" GPS=");
    Serial.print(gps.location.isValid() ? "FIX" : "WAITING");

    Serial.print(" Motors=");
    Serial.println(motorStopped ? "STOPPED" : "FORWARD");
  }

  // Website update every second
  if (millis() - lastTelemetry >= TELEMETRY_INTERVAL) {
    lastTelemetry = millis();
    sendTelemetry();
  }

  delay(10);
}
