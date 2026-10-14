# RailGuard – ESP32 Firmware & Hardware Integration Guide

This directory contains complete Arduino C++ firmware sketches for the **RailGuard Railway Monitoring System** car project.

---

## Hardware Components

1. **ESP32 Development Board** (30-pin or 38-pin version)
2. **ESP32-CAM Board** (AI Thinker Model with OV2640 camera module)
3. **HC-SR04 Ultrasonic Distance Sensor**
4. **MPU6050 6-Axis Motion & Vibration Sensor** (Accelerometer & Gyroscope)
5. **2x FC-51 Infrared Obstacle/Reflectance Sensors** (Track Gap Detection)
6. **NEO-6M GPS Module**
7. **L298N Dual H-Bridge Motor Driver** + DC Gear Motors
8. **Power Supply**: 11.1V/12V LiPo Battery or dual 18650 cells for motors, step-down buck converter (5V/3A) for ESP32 and ESP32-CAM.
9. **Resistors**: 1kΩ and 2kΩ resistors for HC-SR04 5V to 3.3V Echo voltage divider.

---

## Hardware Pinout Reference

| Component | Pin Function | ESP32 GPIO | Voltage / Notes |
| :--- | :--- | :--- | :--- |
| **HC-SR04** | TRIG Output | **GPIO 5** | 5V Power |
| **HC-SR04** | ECHO Input | **GPIO 18** | **Use 1kΩ / 2kΩ Divider to 3.3V** |
| **MPU6050** | SDA | **GPIO 21** | I2C Bus (3.3V) |
| **MPU6050** | SCL | **GPIO 22** | I2C Bus (3.3V) |
| **Left IR (FC-51)** | Digital Out | **GPIO 19** | HIGH = Gap / Derailment Risk |
| **Right IR (FC-51)**| Digital Out | **GPIO 23** | HIGH = Gap / Derailment Risk |
| **NEO-6M GPS** | RX (to GPS TX)| **GPIO 16** | Hardware Serial2 (9600 Baud) |
| **NEO-6M GPS** | TX (to GPS RX)| **GPIO 17** | Hardware Serial2 |
| **L298N Driver**| ENA (PWM A) | **GPIO 25** | PWM Channel 0 |
| **L298N Driver**| IN1 | **GPIO 13** | Direction Control |
| **L298N Driver**| IN2 | **GPIO 14** | Direction Control |
| **L298N Driver**| ENB (PWM B) | **GPIO 26** | PWM Channel 1 |
| **L298N Driver**| IN3 | **GPIO 27** | Direction Control |
| **L298N Driver**| IN4 | **GPIO 32** | Direction Control |
| **Buzzer** | Output | *Disabled* | Sound rendered via Web Audio in UI |

---

## Required Arduino Libraries

Open **Arduino IDE > Sketch > Include Library > Manage Libraries**, search for and install:

1. `Firebase-ESP-Client` by Mobizt (v4.4.x or later)
2. `Adafruit MPU6050` by Adafruit
3. `Adafruit Unified Sensor` by Adafruit
4. `TinyGPSPlus` by Mikal Hart
5. `ArduinoJson` by Benoit Blanchon (v6.x)

---

## Flashing Instructions

### 1. Main Sensor & Control ESP32 (`esp32_railguard.ino`)
1. Open `firmware/esp32_railguard/esp32_railguard.ino` in Arduino IDE.
2. Select Board: **ESP32 Dev Module**.
3. Update `WIFI_SSID`, `WIFI_PASSWORD`, `API_KEY`, and `DATABASE_URL` with your Firebase credentials.
4. Connect ESP32 via USB and upload sketch.
5. Open Serial Monitor at **115200 baud** to verify sensor initialization and Wi-Fi connection.

### 2. ESP32-CAM Streamer (`esp32_cam.ino`)
1. Open `firmware/esp32_cam/esp32_cam.ino`.
2. Select Board: **AI Thinker ESP32-CAM**.
3. Set PSRAM: **Enabled**.
4. Connect ESP32-CAM using an FTDI USB-to-TTL serial adapter (GPIO0 connected to GND during flash).
5. Flash sketch, disconnect GPIO0 from GND, and press Reset.
6. Check Serial Monitor for assigned local IP address (e.g., `http://192.168.1.17/stream`).
7. Enter this URL into the RailGuard Web Dashboard Camera Panel or Settings modal.

---

## Firebase Realtime Database Telemetry Schema

The ESP32 updates telemetry payload to path `railway/latest`:

```json
{
  "timestamp": 1775841000000,
  "distance": 42,
  "obstacle_detected": false,
  "left_ir": 0,
  "right_ir": 0,
  "left_track_gap": false,
  "right_track_gap": false,
  "mpu_connected": true,
  "mpu_status": "CONNECTED",
  "vibration": {
    "x": 0.12,
    "y": 0.05,
    "z": 9.81,
    "magnitude": 0.13
  },
  "gps": {
    "lat": 28.6139,
    "lng": 77.2090,
    "sats": 9,
    "speed_kmh": 14.2
  },
  "motor_status": "RUNNING",
  "motor_speed_pwm": 180,
  "safety_stop": "NORMAL"
}
```
