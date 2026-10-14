# 🚆 RailGuard – Railway Monitoring System

**RailGuard** is a full-stack, real-time railway track inspection and monitoring web platform engineered for ESP32 railway car projects. It integrates live sensor telemetry, track gap detection, motion/vibration monitoring, NEO-6M GPS position mapping, ESP32-CAM video streaming, and real-time safety alert logging over Firebase Realtime Database.

---

## 🌟 Key Features

- **Industrial Dark Dashboard**: High-contrast, responsive telemetry interface with neon green accents, dark metallic cards, and live status indicators.
- **Firebase Realtime Database Integration**: Native real-time subscription to `railway/latest` payload path.
- **ESP32-CAM MJPEG Video Stream**: Live video streaming panel with reload button, camera snapshot download, fullscreen view, and local URL configuration.
- **Deduplicated Safety Alerts**: Real-time event log for obstacles, track gaps, excessive vibration, sensor fault, and connection heartbeat with audio chime triggers.
- **Interactive GPS Track Map**: Leaflet dark map with live marker updates, satellite status, and coordinates display.
- **Vibration & Distance Analytics**: Real-time 3-axis accelerometer area charts and ultrasonic distance proximity trends.
- **Graceful Unconfigured & Stale-Data States**: Automatically detects missing Firebase credentials or lost ESP32 heartbeats and provides an inline Setup Screen instead of fake data.
- **Explicit DEMO MODE**: Interactive simulation mode clearly labeled as `DEMO DATA` for testing without live hardware.
- **Express Backend & Stream Relay**: Includes Node/Express backend for telemetry payload validation and HTTP-to-HTTPS camera stream proxy.

---

## 🛠️ Hardware Requirements & Pinout

| Component | Signal | ESP32 GPIO Pin | Description |
| :--- | :--- | :--- | :--- |
| **HC-SR04** | TRIG | **GPIO 5** | Ultrasonic Trigger |
| **HC-SR04** | ECHO | **GPIO 18** | Ultrasonic Echo (via 1kΩ/2kΩ 5V to 3.3V divider) |
| **MPU6050** | SDA | **GPIO 21** | I2C Data |
| **MPU6050** | SCL | **GPIO 22** | I2C Clock |
| **Left IR (FC-51)** | Digital Out | **GPIO 19** | Left Track-Gap Sensor (HIGH = Gap) |
| **Right IR (FC-51)**| Digital Out | **GPIO 23** | Right Track-Gap Sensor (HIGH = Gap) |
| **NEO-6M GPS** | RX | **GPIO 16** | Serial2 RX (connects to GPS TX) |
| **NEO-6M GPS** | TX | **GPIO 17** | Serial2 TX (connects to GPS RX) |
| **L298N Driver**| ENA, IN1, IN2 | **GPIO 25, 13, 14** | Left Motor PWM & Direction |
| **L298N Driver**| ENB, IN3, IN4 | **GPIO 26, 27, 32** | Right Motor PWM & Direction |

*Note: Buzzer output remains disabled per system specification.*

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the project root (or copy from `.env.example`):

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

VITE_ESP32_CAM_URL=http://192.168.1.17/stream
PORT=5000
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Run Full-Stack (Frontend + Backend Relay)
```bash
npm run start
```
Frontend runs on port `3000` and Express backend API on port `5000`.

---

## 🔒 Firebase Realtime Database Security Rules

Apply the following rules in your Firebase Console under **Realtime Database > Rules**:

```json
{
  "rules": {
    "railway": {
      "latest": {
        ".read": true,
        ".write": "auth != null || newData.hasChildren(['timestamp', 'distance', 'left_ir', 'right_ir'])",
        ".validate": "newData.hasChildren(['distance', 'left_ir', 'right_ir', 'vibration', 'gps', 'motor_status', 'safety_stop'])"
      }
    }
  }
}
```

---

## 📹 ESP32-CAM & LAN / HTTPS Mixed-Content Notes

1. **Private Local IP**: Addresses like `192.168.1.17` are accessible only on the same Wi-Fi network.
2. **HTTPS Mixed Content**: Browsers block unencrypted HTTP video frames when accessing an HTTPS production deployment. For remote/HTTPS access, route the camera stream through the Express proxy relay (`http://localhost:5000/api/camera-proxy?url=http://192.168.1.17/stream`) or use a secure VPN / Tailscale tunnel.

---

## 📁 Repository Structure

```
RAILWAY/
├── .env.example
├── database.rules.json
├── package.json
├── vite.config.js
├── tailwind.config.js
├── server/
│   └── index.js              # Express backend, validator & stream relay proxy
├── src/
│   ├── config/firebase.js    # Firebase connection & fallback state
│   ├── context/TelemetryContext.jsx # Central state management
│   ├── components/           # UI cards, camera panel, charts, map & modals
│   ├── hooks/                # useFirebaseTelemetry hook
│   └── utils/                # Alert deduplication & demo generator
└── firmware/
    ├── README.md
    ├── esp32_railguard/      # Main ESP32 car microcontroller sketch
    └── esp32_cam/            # ESP32-CAM MJPEG stream server sketch
```
