/**
 * Demo Telemetry Data Generator
 * Explicitly used ONLY when Demo Mode is manually toggled on by the user.
 * Generates realistic track monitoring telemetry for testing UI charts & alert rules.
 */

let baseLat = 28.6139; // Default reference coords (e.g. railway test track)
let baseLng = 77.2090;
let step = 0;

export const generateDemoTelemetry = () => {
  step++;
  
  // Sine wave vibration with periodic bump spikes
  const spike = (step % 12 === 0) ? 1.8 : 0.2;
  const accelX = parseFloat((Math.sin(step * 0.3) * 0.4 + (Math.random() * 0.1 - 0.05)).toFixed(2));
  const accelY = parseFloat((Math.cos(step * 0.3) * 0.3 + (Math.random() * 0.1 - 0.05)).toFixed(2));
  const accelZ = parseFloat((9.81 + Math.sin(step * 0.5) * 0.5 + spike).toFixed(2));
  const magnitude = parseFloat((Math.sqrt(accelX**2 + accelY**2 + (accelZ - 9.81)**2)).toFixed(2));

  // Distance fluctuations (simulating track travel with occasional approaching object)
  let distance = Math.round(120 + Math.sin(step * 0.2) * 80 + (Math.random() * 6 - 3));
  if (step % 20 > 15) {
    distance = Math.round(22 - (step % 5) * 3); // Simulate approaching obstacle
  }

  // IR sensors (0 = clear, 1 = gap)
  const leftGap = step % 35 === 0;
  const rightGap = step % 45 === 0;

  // Slowly move GPS along railway vector
  baseLat += 0.00005;
  baseLng += 0.00008;

  const obstacleDetected = distance < 30;
  const safetyStopActive = obstacleDetected || leftGap || rightGap;

  return {
    isDemo: true,
    timestamp: Date.now(),
    formattedTime: new Date().toLocaleTimeString(),
    distance: distance,
    obstacle_detected: obstacleDetected,
    left_ir: leftGap,
    right_ir: rightGap,
    left_track_gap: leftGap,
    right_track_gap: rightGap,
    mpu_connected: true,
    mpu_status: "CONNECTED",
    vibration: {
      x: accelX,
      y: accelY,
      z: accelZ,
      magnitude: magnitude
    },
    gps: {
      lat: parseFloat(baseLat.toFixed(6)),
      lng: parseFloat(baseLng.toFixed(6)),
      sats: 8 + (step % 4),
      speed_kmh: safetyStopActive ? 0.0 : 12.5
    },
    motor_status: safetyStopActive ? "STOPPED" : "RUNNING",
    motor_speed_pwm: safetyStopActive ? 0 : 180,
    motor_direction: "FORWARD",
    safety_stop: safetyStopActive ? "ACTIVE" : "NORMAL",
    battery_voltage: 11.8,
    firmware_version: "v1.2.0-DEMO"
  };
};
