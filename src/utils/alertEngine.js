/**
 * Alert Engine with Deduplication Logic
 * Prevents repeating duplicate alerts on every telemetry update cycle.
 */

// Track last trigger timestamp for each alert key
const activeAlertStates = new Map();
const COOLDOWN_MS = 30000; // 30s minimum between duplicate alerts if state remains active

export const processTelemetryAlerts = (telemetry, isOnline, previousAlerts = []) => {
  if (!telemetry) return previousAlerts;

  const now = Date.now();
  const newAlerts = [];

  const checkAlert = (key, severity, title, message, condition) => {
    const lastTrigger = activeAlertStates.get(key);
    
    if (condition) {
      // Condition is active. Trigger if not triggered recently
      if (!lastTrigger || (now - lastTrigger.timestamp > COOLDOWN_MS)) {
        activeAlertStates.set(key, { active: true, timestamp: now });
        newAlerts.push({
          id: `${key}_${now}_${Math.random().toString(36).substr(2, 4)}`,
          type: key,
          severity, // 'critical' | 'warning' | 'info'
          title,
          message,
          timestamp: new Date().toLocaleTimeString(),
          rawTime: now,
        });
      }
    } else {
      // Condition cleared
      if (lastTrigger && lastTrigger.active) {
        activeAlertStates.set(key, { active: false, timestamp: now });
      }
    }
  };

  // 1. Connection status alert
  checkAlert(
    'CONNECTION_LOST',
    'critical',
    'ESP32 Telemetry Disconnected',
    'No heartbeat received from RailGuard ESP32 unit in over 10 seconds.',
    !isOnline
  );

  // 2. Obstacle detection
  const obstacleDetected = telemetry.distance !== undefined && telemetry.distance < 30;
  const criticalObstacle = telemetry.distance !== undefined && telemetry.distance < 15;
  
  checkAlert(
    'CRITICAL_OBSTACLE',
    'critical',
    'Emergency Stop: Close Obstacle Detected',
    `Obstacle detected at ${telemetry.distance ?? '?'} cm! Safety stop triggered.`,
    criticalObstacle
  );

  checkAlert(
    'OBSTACLE_WARNING',
    'warning',
    'Track Obstacle Ahead',
    `Object detected within ${telemetry.distance ?? '?'} cm of front track buffer.`,
    obstacleDetected && !criticalObstacle
  );

  // 3. Left Track Gap
  const leftGap = telemetry.left_ir === true || telemetry.left_ir === 1 || telemetry.left_track_gap === true;
  checkAlert(
    'LEFT_TRACK_GAP',
    'critical',
    'Left Track Gap Detected',
    'FC-51 Left IR Sensor lost track surface reflection. Derailment risk!',
    leftGap
  );

  // 4. Right Track Gap
  const rightGap = telemetry.right_ir === true || telemetry.right_ir === 1 || telemetry.right_track_gap === true;
  checkAlert(
    'RIGHT_TRACK_GAP',
    'critical',
    'Right Track Gap Detected',
    'FC-51 Right IR Sensor lost track surface reflection. Derailment risk!',
    rightGap
  );

  // 5. Excessive Vibration
  const vibrationMag = telemetry.vibration?.magnitude ?? 0;
  const highVibration = vibrationMag > 2.5;
  checkAlert(
    'HIGH_VIBRATION',
    'warning',
    'Excessive Track Vibration',
    `MPU6050 detected high acceleration spike: ${vibrationMag.toFixed(2)} g. Inspect rails.`,
    highVibration
  );

  // 6. Sensor Failure
  const mpuError = telemetry.mpu_status === 'ERROR' || telemetry.mpu_connected === false;
  checkAlert(
    'MPU_SENSOR_ERROR',
    'warning',
    'MPU6050 Sensor Fault',
    'I2C communication failure with MPU6050 vibration sensor on GPIO21/22.',
    mpuError
  );

  // 7. Safety Stop Active
  const safetyStop = telemetry.safety_stop === true || telemetry.safety_stop === 'ACTIVE';
  checkAlert(
    'SAFETY_STOP_TRIGGERED',
    'info',
    'Safety Interlock Activated',
    'Motor driver L298N outputs disabled by hardware safety routine.',
    safetyStop
  );

  if (newAlerts.length === 0) {
    return previousAlerts;
  }

  // Prepend new alerts and keep max 50 recent entries
  return [...newAlerts, ...previousAlerts].slice(0, 50);
};
