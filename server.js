
import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let latestTelemetry = {};
let telemetryHistory = [];

app.get("/", (req, res) => {
  res.send("RailGuard backend is running");
});

app.post("/api/telemetry", (req, res) => {
  const reading = {
    ...req.body,
    receivedAt: new Date().toISOString(),
  };

  latestTelemetry = reading;
  telemetryHistory.push(reading);
  console.log("History count:", telemetryHistory.length);

  // Maximum 200 readings in memory
  if (telemetryHistory.length > 200) {
    telemetryHistory.shift();
  }

  res.json({ success: true });
});

app.get("/api/telemetry", (req, res) => {
  res.json(latestTelemetry);
});

app.get("/api/history", (req, res) => {
  res.json(telemetryHistory);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`RailGuard backend running on port ${PORT}`);
});
