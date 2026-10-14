import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import https from 'https';

// Load environment variables from .env.local first, then fallback to .env
dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();

let latestTelemetry = null;
const telemetryHistory = [];
const MAX_HISTORY = 200;

const PORT = process.env.PORT || 5000;
const DATABASE_URL = process.env.VITE_FIREBASE_DATABASE_URL || process.env.FIREBASE_DATABASE_URL || '';

app.use(cors());
app.use(express.json());

// 1. Healthcheck endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'RailGuard Express Backend Relay & Telemetry Validator',
    database_configured: Boolean(DATABASE_URL),
    timestamp: new Date().toISOString()
  });
});

// 2. Strict Telemetry Validation Endpoint
// Validates full payload schema matching database.rules.json, ESP32 firmware, and frontend
app.post('/api/telemetry', async (req, res) => {
  const data = req.body;

  if (!data || typeof data !== 'object') {
    return res.status(400).json({ error: 'Invalid JSON payload format.' });
  }

  const errors = [];

  // Required Field: distance
  if (typeof data.distance !== 'number' || data.distance < 0 || data.distance > 1000) {
    errors.push('distance must be a non-negative number in cm (0-1000).');
  }

  // Required Fields: left_ir, right_ir
  if (typeof data.left_ir !== 'boolean' && typeof data.left_ir !== 'number') {
    errors.push('left_ir must be boolean or binary 0/1.');
  }
  if (typeof data.right_ir !== 'boolean' && typeof data.right_ir !== 'number') {
    errors.push('right_ir must be boolean or binary 0/1.');
  }

  // Required Object: vibration
  if (!data.vibration || typeof data.vibration !== 'object') {
    errors.push('vibration must be an object with x, y, z, and magnitude numbers.');
  } else {
    if (typeof data.vibration.x !== 'number') errors.push('vibration.x must be numeric.');
    if (typeof data.vibration.y !== 'number') errors.push('vibration.y must be numeric.');
    if (typeof data.vibration.z !== 'number') errors.push('vibration.z must be numeric.');
    if (typeof data.vibration.magnitude !== 'number' || data.vibration.magnitude < 0) {
      errors.push('vibration.magnitude must be a non-negative number.');
    }
  }

  // Required Object: gps
  if (!data.gps || typeof data.gps !== 'object') {
    errors.push('gps must be an object with lat, lng, sats, and speed_kmh.');
  } else {
    if (typeof data.gps.lat !== 'number') errors.push('gps.lat must be numeric.');
    if (typeof data.gps.lng !== 'number') errors.push('gps.lng must be numeric.');
    if (typeof data.gps.sats !== 'number' || data.gps.sats < 0) {
      errors.push('gps.sats must be a non-negative integer.');
    }
    if (typeof data.gps.speed_kmh !== 'number' || data.gps.speed_kmh < 0) {
      errors.push('gps.speed_kmh must be a non-negative number.');
    }
  }

  // Required Fields: motor_status, safety_stop
  if (typeof data.motor_status !== 'string' || !['RUNNING', 'STOPPED', 'STANDBY'].includes(data.motor_status.toUpperCase())) {
    errors.push('motor_status must be RUNNING, STOPPED, or STANDBY.');
  }

  if (typeof data.safety_stop !== 'boolean' && typeof data.safety_stop !== 'string') {
    errors.push('safety_stop must be boolean or status string (ACTIVE/NORMAL).');
  }

  if (errors.length > 0) {
    return res.status(422).json({
      status: 'REJECTED',
      message: 'Telemetry payload failed schema validation checks.',
      errors
    });
  }

  // Normalize validated payload
  const validatedPayload = {
    timestamp: data.timestamp || Date.now(),
    distance: Math.round(data.distance),
    obstacle_detected: Boolean(data.obstacle_detected ?? (data.distance < 30)),
    left_ir: Boolean(data.left_ir),
    right_ir: Boolean(data.right_ir),
    left_track_gap: Boolean(data.left_ir),
    right_track_gap: Boolean(data.right_ir),
    mpu_connected: Boolean(data.mpu_connected ?? true),
    mpu_status: data.mpu_status || 'CONNECTED',
    vibration: {
      x: Number(data.vibration.x.toFixed(2)),
      y: Number(data.vibration.y.toFixed(2)),
      z: Number(data.vibration.z.toFixed(2)),
      magnitude: Number(data.vibration.magnitude.toFixed(2))
    },
    gps: {
      lat: Number(data.gps.lat.toFixed(6)),
      lng: Number(data.gps.lng.toFixed(6)),
      sats: Math.floor(data.gps.sats),
      speed_kmh: Number(data.gps.speed_kmh.toFixed(1)),
      has_fix: Boolean(data.gps.has_fix ?? (data.gps.lat !== 0 || data.gps.lng !== 0))
    },
    motor_status: data.motor_status.toUpperCase(),
    motor_speed_pwm: Math.min(255, Math.max(0, Number(data.motor_speed_pwm ?? 0))),
    safety_stop: String(data.safety_stop),
    server_timestamp: Date.now(),
    validated: true
  };

  console.log(`[RailGuard Backend] Telemetry validated. Distance: ${validatedPayload.distance}cm | Motors: ${validatedPayload.motor_status}`);

latestTelemetry = validatedPayload;

telemetryHistory.push({
  ...validatedPayload,
  receivedAt: new Date().toISOString()
});

if (telemetryHistory.length > MAX_HISTORY) {
  telemetryHistory.shift();
}

  return res.json({
    status: 'ACCEPTED',
    message: 'Telemetry payload validated successfully against RailGuard schema.',
    data: validatedPayload
  });
});

// 3. Camera Stream Proxy Relay Endpoint
// Resolves browser mixed-content restrictions when viewing local HTTP MJPEG streams over HTTPS
app.get('/api/camera-proxy', (req, res) => {
  const targetCamUrl = req.query.url || process.env.VITE_ESP32_CAM_URL || 'http://192.168.1.17/stream';

  if (!targetCamUrl.startsWith('http://') && !targetCamUrl.startsWith('https://')) {
    return res.status(400).send('Invalid camera URL schema.');
  }

  const client = targetCamUrl.startsWith('https://') ? https : http;

  client.get(targetCamUrl, (streamRes) => {
    res.writeHead(streamRes.statusCode, streamRes.headers);
    streamRes.pipe(res);
  }).on('error', (err) => {
    console.error('[RailGuard Relay] Camera proxy connection error:', err.message);
    res.status(502).json({
      error: 'Failed to connect to local ESP32-CAM stream endpoint.',
      details: err.message,
      targetCamUrl
    });
  });
});

app.get('/api/telemetry', (req, res) => {
  res.json(latestTelemetry);
});

app.get('/api/history', (req, res) => {
  res.json(telemetryHistory);
});

app.listen(PORT, () => {
  console.log(`RailGuard Backend Server running on http://localhost:${PORT}`);
});
