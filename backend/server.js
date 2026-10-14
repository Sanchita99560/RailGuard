
import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

// ---------- MIDDLEWARE ----------
app.use(cors());
app.use(express.json());

// ---------- IN-MEMORY DATA ----------
let latestData = {
  status: "Waiting for ESP32 telemetry",
};

const readings = [];
const faults = [];

const MAX_READINGS = 300;
const MAX_FAULTS = 100;

let previousFaults = new Set();

// ---------- FAULT DETECTION ----------
function activeFaults(data) {
  const result = [];

  if (data.leftGap === true) {
    result.push("Left track gap");
  }

  if (data.rightGap === true) {
    result.push("Right track gap");
  }

  if (data.obstacle === true) {
    result.push("Obstacle detected");
  }

  if (data.vibration === true) {
    result.push("Vibration detected");
  }

  if (data.mpuOK === false) {
    result.push("MPU6050 failure");
  }

  return result;
}

// ---------- HEALTH CHECK ----------
app.get("/api/health", (req, res) => {
  res.status(200).json({
    ok: true,
    service: "RailGuard API",
    port: PORT,
  });
});

// ---------- RECEIVE ESP32 TELEMETRY ----------
app.post("/api/telemetry", (req, res) => {
  try {
    const data = req.body;

    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) {
      return res.status(400).json({
        ok: false,
        error: "Invalid telemetry data",
      });
    }

    const timestamp = new Date().toISOString();

    latestData = {
      ...data,
      receivedAt: timestamp,
    };

    function numberOrNull(value) {
      if (
        value === undefined ||
        value === null ||
        value === "" ||
        !Number.isFinite(Number(value))
      ) {
        return null;
      }

      return Number(value);
    }

    // Save graph readings
    readings.push({
      timestamp,
      distanceCm: numberOrNull(data.distanceCm),
      vibrationDeltaG: numberOrNull(data.vibrationDeltaG),
      leftGap: data.leftGap === true,
      rightGap: data.rightGap === true,
      obstacle: data.obstacle === true,
      vibration: data.vibration === true,
      mpuOK: data.mpuOK,
    });

    if (readings.length > MAX_READINGS) {
      readings.shift();
    }

    // Detect new and cleared faults
    const currentFaults = new Set(activeFaults(data));

    for (const fault of currentFaults) {
      if (!previousFaults.has(fault)) {
        faults.unshift({
          id: `${Date.now()}-${Math.random()}`,
          timestamp,
          fault,
          status: "ACTIVE",
        });
      }
    }

    for (const fault of previousFaults) {
      if (!currentFaults.has(fault)) {
        faults.unshift({
          id: `${Date.now()}-${Math.random()}`,
          timestamp,
          fault,
          status: "CLEARED",
        });
      }
    }

    previousFaults = currentFaults;

    if (faults.length > MAX_FAULTS) {
      faults.length = MAX_FAULTS;
    }

    console.log(
      `[${timestamp}] Telemetry received | Faults: ${
        [...currentFaults].join(", ") || "None"
      }`
    );

    return res.status(200).json({
      ok: true,
      message: "Telemetry received",
    });
  } catch (error) {
    console.error("Telemetry processing error:", error);

    return res.status(500).json({
      ok: false,
      error: "Failed to process telemetry",
    });
  }
});

// ---------- GET LATEST TELEMETRY ----------
app.get("/api/telemetry", (req, res) => {
  res.status(200).json(latestData);
});

// ---------- GET GRAPHS AND FAULT HISTORY ----------
app.get("/api/history", (req, res) => {
  res.status(200).json({
    readings,
    faults,
  });
});

// ---------- HANDLE UNKNOWN API ROUTES ----------
app.use("/api", (req, res) => {
  res.status(404).json({
    ok: false,
    error: "API route not found",
    path: req.path,
  });
});

// ---------- GENERAL ERROR HANDLER ----------
app.use((err, req, res, next) => {
  console.error("Backend error:", err.stack || err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    ok: false,
    error: err.message || "Internal server error",
  });
});

// ---------- START SERVER ----------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`RailGuard API running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
