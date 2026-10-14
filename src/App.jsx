import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import "./App.css";

const getFlag = (value) =>
  value === true ||
  value === 1 ||
  value === "1" ||
  value === "true";

function App() {
  const [data, setData] = useState(null);
  const [graphData, setGraphData] = useState([]);
  const [apiConnected, setApiConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("--");

  useEffect(() => {
    let active = true;

    async function refresh() {
      try {
        const response = await fetch("/api/telemetry", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Telemetry unavailable");
        }

        const telemetry = await response.json();

        // Backend has not received any telemetry yet.
        if (!telemetry || typeof telemetry !== "object") {
          if (active) setApiConnected(false);
          return;
        }

        if (!active) return;

        const distanceValue =
          telemetry.distance ?? telemetry.distanceCm;

        const normalizedData = {
          ...telemetry,
          distance:
            distanceValue == null ||
            distanceValue === "" ||
            !Number.isFinite(Number(distanceValue))
              ? null
              : Number(distanceValue),
        };

        setData(normalizedData);
        setApiConnected(true);
        setLastUpdated(new Date().toLocaleTimeString());

        // Keep only the latest 30 readings in browser memory.
        if (normalizedData.distance !== null) {
          setGraphData((previous) => [
            ...previous,
            {
              time: new Date().toLocaleTimeString(),
              distance: normalizedData.distance,
            },
          ].slice(-30));
        }
      } catch (error) {
        if (active) setApiConnected(false);
      }
    }

    refresh();
    const timer = setInterval(refresh, 2000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const obstacle = getFlag(
    data?.obstacle_detected ?? data?.obstacle
  );

  const leftGap = getFlag(
    data?.left_track_gap ?? data?.leftGap
  );

  const rightGap = getFlag(
    data?.right_track_gap ?? data?.rightGap
  );

  const fault = obstacle || leftGap || rightGap;

  const motorStatus =
    data?.motor_status ??
    data?.motorStatus ??
    data?.motors ??
    (fault ? "STOPPED" : "As reported by ESP32");

  const vibrationMagnitude =
    data?.vibration?.magnitude ??
    data?.vibrationMagnitude ??
    null;

  const mpuConnected =
    data?.mpu_connected ??
    data?.mpuConnected ??
    null;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">R</div>
          <div>
            <h2>RailGuard</h2>
            <span>TRACK SAFETY SYSTEM</span>
          </div>
        </div>

        <nav className="navigation">
          <a href="#overview" className="nav-link active">
            <span>▦</span> Overview
          </a>

          <a href="#sensors" className="nav-link">
            <span>◉</span> Sensor Status
          </a>

          <a href="#graphs" className="nav-link">
            <span>⌁</span> Live Graphs
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-indicator" />
          <div>
            <strong>Monitoring System</strong>
            <span>ESP32 telemetry</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">
              RAILWAY SAFETY / MONITORING
            </div>
            <h1>Monitoring Dashboard</h1>
            <p className="subtitle">
              Track condition and sensor telemetry at a glance.
            </p>
          </div>

          <div className="connection-pill">
            <span
              className={`connection-dot ${
                apiConnected ? "online" : "offline"
              }`}
            />
            {apiConnected ? "API Connected" : "API Disconnected"}
          </div>
        </header>

        <section id="overview" className="status-banner">
          <div>
            <span className="banner-label">
              CURRENT SYSTEM STATUS
            </span>

            <h2
              className={
                !apiConnected
                  ? ""
                  : fault
                    ? "danger-text"
                    : "success-text"
              }
            >
              {!apiConnected
                ? "Waiting for Connection"
                : fault
                  ? "Fault Detected"
                  : "Track Status Normal"}
            </h2>

            <p>
              {!apiConnected
                ? "Waiting for valid telemetry from the backend."
                : fault
                  ? "One or more track safety alerts are active."
                  : "No obstacle or track-gap alert is reported."}
            </p>
          </div>

          <div
            className={`status-symbol ${
              fault ? "fault-symbol" : ""
            }`}
          >
            {fault ? "!" : "✓"}
          </div>
        </section>

        <section id="sensors" className="section-block">
          <div className="section-heading">
            <div>
              <h2>Sensor Overview</h2>
              <p>Latest readings received from the ESP32</p>
            </div>

            <span className="updated-label">
              Updated: {lastUpdated}
            </span>
          </div>

          <div className="sensor-grid">
            <article className="sensor-card">
              <div className="sensor-card-top">
                <span className="sensor-icon blue">↔</span>
                <span className="mini-label">ULTRASONIC</span>
              </div>

              <p className="sensor-title">Distance</p>

              <div className="sensor-value">
                {data?.distance == null
                  ? "--"
                  : data.distance}
                <span>
                  {data?.distance == null ? "" : " cm"}
                </span>
              </div>

              <p className="sensor-foot">HC-SR04 sensor</p>
            </article>

            <article className="sensor-card">
              <div className="sensor-card-top">
                <span className="sensor-icon red">!</span>
                <span className="mini-label">SAFETY</span>
              </div>

              <p className="sensor-title">Obstacle</p>

              <div
                className={`state-value ${
                  obstacle ? "bad" : "good"
                }`}
              >
                {obstacle ? "Detected" : "Clear"}
              </div>

              <p className="sensor-foot">
                Obstacle detection
              </p>
            </article>

            <article className="sensor-card">
              <div className="sensor-card-top">
                <span className="sensor-icon amber">L</span>
                <span className="mini-label">TRACK SENSOR</span>
              </div>

              <p className="sensor-title">Left Track</p>

              <div
                className={`state-value ${
                  leftGap ? "bad" : "good"
                }`}
              >
                {leftGap ? "Gap Detected" : "Normal"}
              </div>

              <p className="sensor-foot">Left IR module</p>
            </article>

            <article className="sensor-card">
              <div className="sensor-card-top">
                <span className="sensor-icon amber">R</span>
                <span className="mini-label">TRACK SENSOR</span>
              </div>

              <p className="sensor-title">Right Track</p>

              <div
                className={`state-value ${
                  rightGap ? "bad" : "good"
                }`}
              >
                {rightGap ? "Gap Detected" : "Normal"}
              </div>

              <p className="sensor-foot">Right IR module</p>
            </article>

            <article className="sensor-card">
              <div className="sensor-card-top">
                <span className="sensor-icon purple">M</span>
                <span className="mini-label">MOTION MODULE</span>
              </div>

              <p className="sensor-title">MPU6050</p>

              <div
                className={`state-value ${
                  mpuConnected === false ||
                  mpuConnected === 0
                    ? "bad"
                    : "good"
                }`}
              >
                {mpuConnected === false ||
                mpuConnected === 0
                  ? "Disconnected"
                  : mpuConnected === true ||
                    mpuConnected === 1
                    ? "Connected"
                    : "Unknown"}
              </div>

              <p className="sensor-foot">
                MPU6050 connection status
              </p>
            </article>

            <article className="sensor-card">
              <div className="sensor-card-top">
                <span className="sensor-icon green">〰</span>
                <span className="mini-label">VIBRATION</span>
              </div>

              <p className="sensor-title">
                Vibration Magnitude
              </p>

              <div className="sensor-value">
                {vibrationMagnitude == null
                  ? "--"
                  : Number(vibrationMagnitude).toFixed(2)}
              </div>

              <p className="sensor-foot">
                {vibrationMagnitude == null
                  ? "No measurement received"
                  : "Latest MPU6050 reading"}
              </p>
            </article>
          </div>
        </section>

        <section className="summary-grid">
          <article className="summary-card">
            <span className="summary-label">
              TRACK GAP ALERTS
            </span>

            <strong>
              {Number(leftGap) + Number(rightGap)}
            </strong>

            <span className="summary-note">
              Currently active
            </span>
          </article>

          <article className="summary-card">
            <span className="summary-label">
              OBSTACLE ALERT
            </span>

            <strong>
              {obstacle ? "ACTIVE" : "CLEAR"}
            </strong>

            <span className="summary-note">
              Latest sensor status
            </span>
          </article>

          <article className="summary-card">
            <span className="summary-label">MOTOR STATUS</span>

            <strong className="motor-value">
              {String(motorStatus)}
            </strong>

            <span className="summary-note">
              Based on available telemetry
            </span>
          </article>
        </section>

        <section className="panel section-block">
          <div className="section-heading">
            <div>
              <h2>Live Camera</h2>
              <p>Real-time railway track monitoring</p>
            </div>

            <span className="chart-unit">ESP32-CAM</span>
          </div>

          <div className="clean-camera">
            <img
              src="http://192.168.81.227:81/stream"
              alt="Live railway track camera"
            />
          </div>
        </section>

        <section id="graphs" className="panel section-block">
          <div className="section-heading">
            <div>
              <h2>Live Distance Monitoring</h2>
              <p>
                Latest 30 readings stored temporarily in browser
              </p>
            </div>

            <span className="chart-unit">
              Distance · cm
            </span>
          </div>

          {graphData.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">⌁</div>

              <strong>No live graph data yet</strong>

              <p>
                The graph will appear as soon as valid distance
                readings arrive from the ESP32 backend.
              </p>
            </div>
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={graphData}
                  margin={{
                    top: 10,
                    right: 18,
                    left: 0,
                    bottom: 8,
                  }}
                >
                  <CartesianGrid
                    stroke="#27354a"
                    strokeDasharray="4 4"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="time"
                    stroke="#8b9bb2"
                    tick={{ fontSize: 11 }}
                    minTickGap={25}
                  />

                  <YAxis
                    stroke="#8b9bb2"
                    tick={{ fontSize: 11 }}
                    width={48}
                    domain={["auto", "auto"]}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#111c2e",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#f8fafc",
                    }}
                  />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="distance"
                    name="Distance (cm)"
                    stroke="#38bdf8"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <footer className="footer">
          <span>
            RailGuard · Railway Track Safety Project
          </span>

          <span>Live refresh: 2 seconds</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
