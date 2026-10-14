
import React, { useState } from "react";

const CAMERA_URL = "http://192.168.88.227:81/stream";

export default function CameraFeed() {
  const [cameraStatus, setCameraStatus] = useState("connecting");
  const [reloadKey, setReloadKey] = useState(0);

  const statusConfig = {
    connecting: {
      label: "CONNECTING",
      color: "#f59e0b",
    },
    live: {
      label: "LIVE",
      color: "#22c55e",
    },
    error: {
      label: "OFFLINE",
      color: "#ef4444",
    },
  };

  const status = statusConfig[cameraStatus];

  function reconnectCamera() {
    setCameraStatus("connecting");
    setReloadKey((previousKey) => previousKey + 1);
  }

  return (
    <section
      style={{
        margin: "24px 0",
        padding: "20px",
        border: "1px solid #293548",
        borderRadius: "16px",
        background: "linear-gradient(145deg, #111827, #0b1220)",
        boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
        color: "#f8fafc",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "18px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "22px" }}>
            ESP32-CAM Live Feed
          </h2>

          <p
            style={{
              color: "#94a3b8",
              margin: "7px 0 0",
              fontSize: "14px",
            }}
          >
            Railway Track Visual Monitoring
          </p>
        </div>

        {/* Status Badge */}
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 12px",
            borderRadius: "20px",
            background: `${status.color}20`,
            color: status.color,
            border: `1px solid ${status.color}70`,
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.5px",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: status.color,
              boxShadow: `0 0 8px ${status.color}`,
            }}
          />

          {status.label}
        </span>
      </div>

      {/* Camera Video Frame */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "900px",
          aspectRatio: "16 / 9",
          margin: "0 auto",
          overflow: "hidden",
          borderRadius: "12px",
          background: "#080d17",
          border: "1px solid #263449",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img
          key={reloadKey}
          src={`${CAMERA_URL}?reload=${reloadKey}`}
          alt="Live railway monitoring camera"
          onLoad={() => setCameraStatus("live")}
          onError={() => setCameraStatus("error")}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />

        {cameraStatus === "error" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              background: "rgba(8,13,23,0.92)",
              color: "#fca5a5",
              textAlign: "center",
              padding: "16px",
            }}
          >
            <span style={{ fontSize: "18px", fontWeight: 700 }}>
              Camera Offline
            </span>

            <span style={{ color: "#94a3b8", fontSize: "13px" }}>
              Check the camera power and Wi-Fi connection.
            </span>
          </div>
        )}
      </div>

      {/* Reconnect Button */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "16px",
        }}
      >
        <button
          type="button"
          onClick={reconnectCamera}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "1px solid #475569",
            background: "#1e293b",
            color: "#f8fafc",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "13px",
          }}
        >
          ↻ Reconnect Camera
        </button>
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
          flexWrap: "wrap",
          marginTop: "16px",
          paddingTop: "12px",
          borderTop: "1px solid #263449",
          color: "#94a3b8",
          fontSize: "12px",
        }}
      >
        <span>Camera: ESP32-CAM</span>
        <span>Stream: MJPEG</span>
        <span>Resolution: QVGA 320 × 240</span>
      </div>
    </section>
  );
}
