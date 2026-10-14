import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { 
  AlertTriangle, 
  Info, 
  WifiOff, 
  Database, 
  ToggleLeft, 
  ShieldAlert, 
  Radio, 
  Clock, 
  RefreshCw,
  Lock
} from 'lucide-react';

export default function StatusBanner() {
  const { 
    isOnline, 
    isConnected,
    isLoading, 
    isPermissionDenied,
    isStale,
    hasReceivedData,
    error, 
    staleSeconds, 
    demoMode, 
    setDemoMode,
    isConfigured,
    setShowSetupGuide
  } = useTelemetry();

  return (
    <div className="space-y-3 mb-6 font-mono text-xs">
      
      {/* 1. Missing Firebase Config Banner */}
      {!isConfigured && !demoMode && (
        <div className="bg-amber-950/80 border border-amber-500/50 rounded-lg p-4 text-amber-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <h4 className="font-semibold text-amber-100 text-sm">
                Firebase Realtime Database Unconfigured
              </h4>
              <p className="text-amber-300/90 mt-0.5">
                Environment variables in <code className="bg-amber-900/60 px-1 py-0.5 rounded text-amber-200">.env.local</code> are missing or incomplete.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={() => setDemoMode(true)}
              className="px-3 py-1.5 font-medium bg-amber-500 hover:bg-amber-400 text-slate-950 rounded transition-colors"
            >
              Enable Demo Mode
            </button>
            <button
              onClick={() => setShowSetupGuide(true)}
              className="px-3 py-1.5 font-medium bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-500/40 rounded transition-colors"
            >
              Setup Guide
            </button>
          </div>
        </div>
      )}

      {/* 2. Permission Denied State */}
      {isPermissionDenied && !demoMode && (
        <div className="bg-rose-950/90 border border-rose-500/70 rounded-lg p-4 text-rose-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xl glow-red">
          <div className="flex items-start gap-3">
            <Lock className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-rose-100 text-sm flex items-center gap-2">
                Firebase Permission Denied (403 Forbidden)
              </h4>
              <p className="text-rose-200/90 mt-1 leading-relaxed">
                Database rules at <code className="bg-rose-900/60 px-1.5 py-0.5 rounded text-rose-100 font-bold">railway/latest</code> rejected read access.
                Ensure <strong>Anonymous Authentication</strong> is enabled in Firebase Console (<em>Authentication &gt; Sign-in method &gt; Anonymous</em>) and deploy <code className="text-rose-100">database.rules.json</code>.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
            <button
              onClick={() => setShowSetupGuide(true)}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded transition-colors"
            >
              View Rules Guide
            </button>
            <button
              onClick={() => setDemoMode(true)}
              className="px-3 py-1.5 bg-[#1a2333] hover:bg-[#243047] text-slate-200 border border-[#2d3b54] rounded transition-colors"
            >
              Preview Demo Mode
            </button>
          </div>
        </div>
      )}

      {/* 3. Loading Initial Connection */}
      {isLoading && !demoMode && (
        <div className="bg-cyan-950/60 border border-cyan-500/40 rounded-lg px-4 py-3 text-cyan-200 flex items-center gap-3 shadow-md">
          <RefreshCw className="w-5 h-5 text-cyan-400 animate-spin shrink-0" />
          <div>
            <h4 className="font-bold text-cyan-100 text-xs">
              Connecting to Firebase Realtime Database...
            </h4>
            <p className="text-cyan-300/80 text-[11px] mt-0.5">
              Subscribing to telemetry node <code className="bg-cyan-900/50 px-1 py-0.5 rounded">railway/latest</code>
            </p>
          </div>
        </div>
      )}

      {/* 4. Awaiting Real Hardware Telemetry (Connected, but no payload written yet) */}
      {!hasReceivedData && isConnected && !isLoading && !demoMode && !isPermissionDenied && (
        <div className="bg-blue-950/70 border border-blue-500/50 rounded-lg p-4 text-blue-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <Radio className="w-6 h-6 text-blue-400 shrink-0 animate-pulse" />
            <div>
              <h4 className="font-bold text-blue-100 text-sm flex items-center gap-2">
                Firebase Connected • Awaiting First Telemetry Payload
              </h4>
              <p className="text-blue-300/90 mt-0.5 text-xs">
                Real-time connection active at <code className="bg-blue-900/60 px-1 py-0.5 rounded text-blue-100">railway/latest</code>. No data received from real ESP32 car yet. Power on your vehicle to transmit live sensor telemetry.
              </p>
            </div>
          </div>
          <button
            onClick={() => setDemoMode(true)}
            className="px-3 py-1.5 font-medium bg-[#1a2333] hover:bg-[#243047] text-slate-200 border border-[#2d3b54] rounded transition-colors shrink-0 self-end md:self-auto"
          >
            Enable Demo Mode
          </button>
        </div>
      )}

      {/* 5. Stale Data State (Telemetry exists, but heartbeat stopped >10s) */}
      {isStale && !demoMode && hasReceivedData && (
        <div className="bg-amber-950/80 border border-amber-500/60 rounded-lg p-4 text-amber-200 flex items-center justify-between gap-3 shadow-lg glow-amber">
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-amber-400 shrink-0 animate-pulse" />
            <div>
              <h4 className="font-bold text-amber-100 text-sm flex items-center gap-2">
                Stale Telemetry: ESP32 Transmitter Inactive
                <span className="text-[11px] font-normal bg-amber-900/80 px-2 py-0.5 rounded border border-amber-500/40">
                  Last heartbeat: {staleSeconds}s ago
                </span>
              </h4>
              <p className="text-amber-300/90 mt-0.5 text-xs">
                Data shown below is the last known state. ESP32 rail car may be out of Wi-Fi range or undergoing emergency stop.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 6. Disconnected State (.info/connected is false) */}
      {!isConnected && isConfigured && !isLoading && !demoMode && (
        <div className="bg-rose-950/70 border border-rose-500/50 rounded-lg p-3 text-rose-200 flex items-center gap-3 shadow-md">
          <WifiOff className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <h4 className="font-bold text-rose-100 text-xs">
              Disconnected from Firebase Realtime Database
            </h4>
            <p className="text-rose-300/80 text-[11px]">
              Network connection to Firebase servers dropped. Attempting automatic reconnection...
            </p>
          </div>
        </div>
      )}

      {/* 7. DEMO DATA ACTIVE Banner */}
      {demoMode && (
        <div className="bg-emerald-950/50 border border-emerald-500/50 rounded-lg px-4 py-3 text-emerald-200 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <div className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold text-xs uppercase border border-emerald-500/40 tracking-wider">
              DEMO DATA ACTIVE
            </div>
            <p className="text-emerald-300/90 text-xs hidden sm:block">
              Simulating ESP32 track telemetry for testing. Values are synthetic and not from real sensors.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-xs hidden md:inline">Switch to Live Firebase:</span>
            <button
              onClick={() => setDemoMode(false)}
              className="flex items-center gap-1.5 px-3 py-1 font-medium bg-[#1a2333] hover:bg-[#243047] text-slate-200 border border-[#2d3b54] rounded transition-all"
            >
              <ToggleLeft className="w-4 h-4 text-slate-400" />
              <span>Disable Demo</span>
            </button>
          </div>
        </div>
      )}

      {/* 8. Generic Uncaught Firebase Error */}
      {error && !isPermissionDenied && !demoMode && (
        <div className="bg-rose-950/80 border border-rose-500/40 rounded-lg p-3 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>Firebase Error: {error}</span>
        </div>
      )}

    </div>
  );
}
