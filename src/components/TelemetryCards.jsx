import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { 
  Radar, 
  Activity, 
  Compass, 
  Zap, 
  ShieldCheck, 
  ShieldAlert, 
  MapPin, 
  Clock, 
  Wifi, 
  Video,
  Radio,
  Sliders,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

export default function TelemetryCards() {
  const { 
    telemetry, 
    isOnline, 
    isStale,
    isConnected,
    isCamOnline, 
    staleSeconds,
    demoMode 
  } = useTelemetry();

  const hasData = Boolean(telemetry);

  // Strictly use telemetry values; do not substitute fake numbers
  const distance = hasData && typeof telemetry.distance === 'number' ? telemetry.distance : null;
  const obstacleDetected = hasData 
    ? (telemetry.obstacle_detected !== undefined ? Boolean(telemetry.obstacle_detected) : (distance !== null && distance < 30))
    : null;
  
  const leftIrGap = hasData 
    ? Boolean(telemetry.left_ir === true || telemetry.left_ir === 1 || telemetry.left_track_gap === true)
    : null;

  const rightIrGap = hasData 
    ? Boolean(telemetry.right_ir === true || telemetry.right_ir === 1 || telemetry.right_track_gap === true)
    : null;
  
  const mpuConnected = hasData ? (telemetry.mpu_connected ?? true) : null;
  const mpuStatus = hasData ? (telemetry.mpu_status || (mpuConnected ? 'CONNECTED' : 'ERROR')) : null;
  const accelX = hasData && telemetry.vibration?.x !== undefined ? telemetry.vibration.x : null;
  const accelY = hasData && telemetry.vibration?.y !== undefined ? telemetry.vibration.y : null;
  const accelZ = hasData && telemetry.vibration?.z !== undefined ? telemetry.vibration.z : null;
  const vibrationMag = hasData && telemetry.vibration?.magnitude !== undefined ? telemetry.vibration.magnitude : null;

  const motorStatus = hasData ? (telemetry.motor_status || 'UNKNOWN') : null;
  const motorSpeed = hasData && telemetry.motor_speed_pwm !== undefined ? telemetry.motor_speed_pwm : null;
  
  const safetyStopActive = hasData
    ? Boolean(telemetry.safety_stop === true || telemetry.safety_stop === 'ACTIVE' || obstacleDetected || leftIrGap || rightIrGap)
    : null;
  
  const hasGpsFix = hasData && telemetry.gps && (telemetry.gps.has_fix !== false) && (telemetry.gps.lat !== 0 || telemetry.gps.lng !== 0);
  const gpsLat = hasData && hasGpsFix && telemetry.gps?.lat !== undefined ? telemetry.gps.lat : null;
  const gpsLng = hasData && hasGpsFix && telemetry.gps?.lng !== undefined ? telemetry.gps.lng : null;
  const gpsSats = hasData && telemetry.gps?.sats !== undefined ? telemetry.gps.sats : null;
  const gpsSpeed = hasData && telemetry.gps?.speed_kmh !== undefined ? telemetry.gps.speed_kmh : null;

  // Formatted Timestamp: if epoch ms or ISO string
  const formatTime = (ts) => {
    if (!ts) return '--:--:--';
    if (typeof ts === 'number') {
      // If epoch ms (> 1.6e12)
      if (ts > 1000000000000) {
        return new Date(ts).toLocaleTimeString();
      }
      // If millis elapsed from ESP32 boot
      return `+${Math.floor(ts / 1000)}s uptime`;
    }
    return String(ts);
  };

  const timestampFormatted = hasData ? (telemetry.formattedTime || formatTime(telemetry.timestamp)) : 'Awaiting Data';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 font-mono">
      
      {/* CARD 1: HC-SR04 Ultrasonic Distance & Obstacle Detection */}
      <div className={`bg-[#121824] border rounded-xl p-5 shadow-lg transition-all ${
        obstacleDetected === true 
          ? 'border-rose-500/70 glow-red' 
          : 'border-[#1f293d] hover:border-emerald-500/40'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Radar className={`w-4 h-4 ${obstacleDetected ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`} />
            Obstacle Distance
          </span>
          <span className={`px-2 py-0.5 text-xs font-bold rounded ${
            !hasData 
              ? 'bg-slate-900 text-slate-400 border border-slate-700' 
              : obstacleDetected 
              ? 'bg-rose-950 text-rose-300 border border-rose-500/60 animate-pulse' 
              : 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
          }`}>
            DETECTED: {!hasData ? '--' : obstacleDetected ? 'YES' : 'NO'}
          </span>
        </div>

        <div className="flex items-baseline justify-between mt-2">
          <div>
            <span className={`text-4xl font-bold tracking-tight ${
              !hasData ? 'text-slate-500' : obstacleDetected ? 'text-rose-400' : 'text-white'
            }`}>
              {distance !== null ? distance : '--'}
            </span>
            <span className="text-sm text-slate-400 ml-1.5">{distance !== null ? 'cm' : ''}</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block">HC-SR04 Sensor</span>
            <span className="text-[11px] text-slate-500">GPIO5 / GPIO18</span>
          </div>
        </div>

        {/* Distance Proximity Bar */}
        <div className="mt-4 bg-[#0a0d14] h-2 rounded-full overflow-hidden border border-[#1f293d]">
          <div 
            className={`h-full transition-all duration-300 ${
              distance === null 
                ? 'w-0' 
                : distance < 20 
                ? 'bg-rose-500' 
                : distance < 50 
                ? 'bg-amber-500' 
                : 'bg-emerald-500'
            }`}
            style={{ width: distance !== null ? `${Math.min(100, Math.max(0, distance / 200 * 100))}%` : '0%' }}
          />
        </div>
      </div>

      {/* CARD 2: Dual FC-51 IR Track-Gap Sensors */}
      <div className={`bg-[#121824] border rounded-xl p-5 shadow-lg transition-all ${
        (leftIrGap === true || rightIrGap === true) 
          ? 'border-rose-500/70 glow-red' 
          : 'border-[#1f293d] hover:border-emerald-500/40'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-cyan-400" />
            Track-Gap Sensors (FC-51)
          </span>
          <span className="text-[11px] text-slate-400">GPIO19 / 23</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-2">
          {/* Left Track IR */}
          <div className={`p-3 rounded-lg border ${
            !hasData 
              ? 'bg-[#0d1117] border-[#1f293d] text-slate-400' 
              : leftIrGap 
              ? 'bg-rose-950/70 border-rose-500/60 text-rose-200' 
              : 'bg-[#0d1117] border-[#1f293d] text-emerald-300'
          }`}>
            <div className="text-[11px] text-slate-400 uppercase">Left Rail</div>
            <div className="text-xs font-bold mt-1 flex items-center justify-between">
              <span>{!hasData ? 'NO DATA' : leftIrGap ? 'GAP DETECTED' : 'CLEAR'}</span>
              <span className={`w-2.5 h-2.5 rounded-full ${
                !hasData ? 'bg-slate-600' : leftIrGap ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
              }`} />
            </div>
          </div>

          {/* Right Track IR */}
          <div className={`p-3 rounded-lg border ${
            !hasData 
              ? 'bg-[#0d1117] border-[#1f293d] text-slate-400' 
              : rightIrGap 
              ? 'bg-rose-950/70 border-rose-500/60 text-rose-200' 
              : 'bg-[#0d1117] border-[#1f293d] text-emerald-300'
          }`}>
            <div className="text-[11px] text-slate-400 uppercase">Right Rail</div>
            <div className="text-xs font-bold mt-1 flex items-center justify-between">
              <span>{!hasData ? 'NO DATA' : rightIrGap ? 'GAP DETECTED' : 'CLEAR'}</span>
              <span className={`w-2.5 h-2.5 rounded-full ${
                !hasData ? 'bg-slate-600' : rightIrGap ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
              }`} />
            </div>
          </div>
        </div>
      </div>

      {/* CARD 3: MPU6050 Vibration & 3-Axis Accel */}
      <div className="bg-[#121824] border border-[#1f293d] hover:border-emerald-500/40 rounded-xl p-5 shadow-lg transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-purple-400" />
            MPU6050 Vibration
          </span>
          <span className={`px-2 py-0.5 text-[10px] rounded ${
            !hasData 
              ? 'bg-slate-900 text-slate-400 border border-slate-700' 
              : mpuStatus === 'CONNECTED' 
              ? 'bg-purple-950 text-purple-300 border border-purple-500/40' 
              : 'bg-rose-950 text-rose-300 border border-rose-500/40'
          }`}>
            {!hasData ? 'NO DATA' : mpuStatus}
          </span>
        </div>

        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-3xl font-bold text-white tracking-tight">
              {vibrationMag !== null ? vibrationMag.toFixed(2) : '--'}
            </span>
            <span className="text-xs text-slate-400 ml-1">
              {vibrationMag !== null ? 'g (Magnitude)' : ''}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1 mt-3 pt-2 border-t border-[#1f293d] text-center text-xs">
          <div className="bg-[#0d1117] p-1.5 rounded">
            <span className="text-slate-500 block text-[10px]">X-AXIS</span>
            <span className="text-purple-300">{accelX !== null ? accelX.toFixed(1) : '--'}</span>
          </div>
          <div className="bg-[#0d1117] p-1.5 rounded">
            <span className="text-slate-500 block text-[10px]">Y-AXIS</span>
            <span className="text-purple-300">{accelY !== null ? accelY.toFixed(1) : '--'}</span>
          </div>
          <div className="bg-[#0d1117] p-1.5 rounded">
            <span className="text-slate-500 block text-[10px]">Z-AXIS</span>
            <span className="text-purple-300">{accelZ !== null ? accelZ.toFixed(1) : '--'}</span>
          </div>
        </div>
      </div>

      {/* CARD 4: L298N Motor & Safety-Stop Status */}
      <div className={`bg-[#121824] border rounded-xl p-5 shadow-lg transition-all ${
        safetyStopActive === true 
          ? 'border-amber-500/70 glow-amber' 
          : 'border-[#1f293d] hover:border-emerald-500/40'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            L298N Motor Driver
          </span>
          <span className={`px-2 py-0.5 text-xs font-bold rounded flex items-center gap-1 ${
            !hasData 
              ? 'bg-slate-900 text-slate-400 border border-slate-700' 
              : safetyStopActive 
              ? 'bg-amber-950 text-amber-300 border border-amber-500/40' 
              : 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
          }`}>
            {safetyStopActive ? <ShieldAlert className="w-3 h-3 text-amber-400" /> : <ShieldCheck className="w-3 h-3 text-emerald-400" />}
            STOP: {!hasData ? '--' : safetyStopActive ? 'ACTIVE' : 'NORMAL'}
          </span>
        </div>

        <div className="flex items-baseline justify-between mt-2">
          <div>
            <span className={`text-2xl font-bold tracking-tight ${
              !hasData ? 'text-slate-500' : motorStatus === 'RUNNING' ? 'text-emerald-400' : 'text-slate-400'
            }`}>
              {!hasData ? '--' : motorStatus}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block">PWM Output</span>
            <span className="text-sm font-bold text-slate-200">
              {motorSpeed !== null ? `${motorSpeed} / 255` : '--'}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-[#1f293d] flex items-center justify-between text-xs text-slate-400">
          <span>Pins: ENA25, IN1-13, IN2-14</span>
          <span className={`px-2 py-0.5 rounded text-[10px] ${
            !hasData 
              ? 'bg-slate-900 text-slate-500' 
              : safetyStopActive 
              ? 'bg-rose-900/60 text-rose-200' 
              : 'bg-emerald-900/60 text-emerald-200'
          }`}>
            {!hasData ? 'STANDBY' : safetyStopActive ? 'INTERLOCK CUTOFF' : 'HARDWARE READY'}
          </span>
        </div>
      </div>

      {/* CARD 5: NEO-6M GPS Coordinates & Satellites */}
      <div className="bg-[#121824] border border-[#1f293d] hover:border-emerald-500/40 rounded-xl p-5 shadow-lg transition-all md:col-span-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-cyan-400" />
            NEO-6M GPS Telemetry
          </span>
          <span className="px-2 py-0.5 text-xs rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
            SATELLITES: {gpsSats !== null ? gpsSats : '--'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
          <div className="bg-[#0d1117] p-2.5 rounded-lg border border-[#1f293d]">
            <span className="text-[10px] text-slate-500 block">LATITUDE</span>
            <span className="text-sm font-bold text-slate-200">
              {gpsLat !== null ? gpsLat.toFixed(6) : hasData && !hasGpsFix ? 'NO FIX' : '--'}
            </span>
          </div>
          <div className="bg-[#0d1117] p-2.5 rounded-lg border border-[#1f293d]">
            <span className="text-[10px] text-slate-500 block">LONGITUDE</span>
            <span className="text-sm font-bold text-slate-200">
              {gpsLng !== null ? gpsLng.toFixed(6) : hasData && !hasGpsFix ? 'SEARCHING...' : '--'}
            </span>
          </div>
          <div className="bg-[#0d1117] p-2.5 rounded-lg border border-[#1f293d]">
            <span className="text-[10px] text-slate-500 block">SPEED</span>
            <span className="text-sm font-bold text-emerald-400">
              {gpsSpeed !== null ? `${gpsSpeed.toFixed(1)} km/h` : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* CARD 6: System Timestamps & Diagnostics */}
      <div className="bg-[#121824] border border-[#1f293d] hover:border-emerald-500/40 rounded-xl p-5 shadow-lg transition-all md:col-span-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-emerald-400" />
            Connection Diagnostics & Heartbeat
          </span>
          <span className="text-xs text-slate-400">
            Path: <code className="text-emerald-400">railway/latest</code>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2 text-xs">
          <div className="bg-[#0d1117] p-2.5 rounded-lg border border-[#1f293d]">
            <span className="text-[10px] text-slate-500 block">LAST DATA TIMESTAMP</span>
            <span className={`text-sm font-bold ${hasData ? 'text-white' : 'text-slate-500'}`}>
              {timestampFormatted}
            </span>
          </div>

          <div className="bg-[#0d1117] p-2.5 rounded-lg border border-[#1f293d]">
            <span className="text-[10px] text-slate-500 block">ESP32 TELEMETRY</span>
            <div className="flex items-center gap-1.5 mt-1">
              <Wifi className={`w-3.5 h-3.5 ${isOnline ? 'text-emerald-400' : isStale ? 'text-amber-400' : 'text-rose-400'}`} />
              <span className={`font-bold ${
                isOnline ? 'text-emerald-400' : isStale ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {isOnline ? 'ONLINE' : isStale ? `STALE (${staleSeconds}s)` : 'DISCONNECTED'}
              </span>
            </div>
          </div>

          <div className="bg-[#0d1117] p-2.5 rounded-lg border border-[#1f293d] col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-500 block">CAMERA STREAM</span>
            <div className="flex items-center gap-1.5 mt-1">
              <Video className={`w-3.5 h-3.5 ${isCamOnline ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span className={`font-bold ${isCamOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isCamOnline ? 'STREAMING' : 'READY / LAN'}
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
