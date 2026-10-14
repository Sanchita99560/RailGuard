import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { 
  ShieldAlert, 
  Activity, 
  Settings, 
  Cpu, 
  HelpCircle, 
  Wifi, 
  WifiOff, 
  Clock
} from 'lucide-react';

export default function Header() {
  const { 
    isOnline, 
    isStale,
    demoMode, 
    setShowSetupGuide, 
    setShowPinout, 
    setShowSettings
  } = useTelemetry();

  return (
    <header className="bg-[#121824] border-b border-[#1f293d] sticky top-0 z-30 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Title */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 font-mono shadow-[0_0_12px_rgba(16,185,129,0.2)]">
            <ShieldAlert className="w-6 h-6 text-emerald-400" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isOnline ? 'bg-emerald-400' : isStale ? 'bg-amber-400' : 'bg-rose-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${
                isOnline ? 'bg-emerald-500' : isStale ? 'bg-amber-500' : 'bg-rose-500'
              }`}></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white font-mono flex items-center">
                Rail<span className="text-emerald-400">Guard</span>
              </h1>
              <span className="text-xs px-2 py-0.5 rounded bg-[#1f293d] text-slate-300 font-mono border border-slate-700">
                v1.2.0
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono hidden sm:block">
              ESP32 Railway Monitoring & Track Safety System
            </p>
          </div>
        </div>

        {/* Center System Status Badges */}
        <div className="hidden md:flex items-center gap-3">
          {/* Telemetry Status */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono border ${
            isOnline 
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300' 
              : isStale
              ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
              : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
          }`}>
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5" />
            ) : isStale ? (
              <Clock className="w-3.5 h-3.5" />
            ) : (
              <WifiOff className="w-3.5 h-3.5" />
            )}
            <span>
              ESP32: {isOnline ? 'ONLINE' : isStale ? 'STALE' : 'OFFLINE'}
            </span>
          </div>

          {/* Mode Badge */}
          {demoMode ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono bg-amber-950/70 border border-amber-500/50 text-amber-300 animate-pulse">
              <Activity className="w-3.5 h-3.5" />
              <span>DEMO MODE ACTIVE</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono bg-cyan-950/60 border border-cyan-500/40 text-cyan-300">
              <Activity className="w-3.5 h-3.5" />
              <span>REAL-TIME FIREBASE</span>
            </div>
          )}
        </div>

        {/* Action Controls & Navigation */}
        <div className="flex items-center gap-2">
          
          {/* Hardware Pinout Button */}
          <button
            onClick={() => setShowPinout(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium rounded-lg bg-[#1a2333] hover:bg-[#243047] text-slate-200 border border-[#2d3b54] transition-all"
            title="View ESP32 GPIO Pin Mapping"
          >
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span className="hidden lg:inline">GPIO Pins</span>
          </button>

          {/* Setup Guide Button */}
          <button
            onClick={() => setShowSetupGuide(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium rounded-lg bg-[#1a2333] hover:bg-[#243047] text-slate-200 border border-[#2d3b54] transition-all"
            title="Firebase & Hardware Setup Guide"
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span className="hidden lg:inline">Setup Guide</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 text-slate-300 hover:text-white rounded-lg bg-[#1a2333] hover:bg-[#243047] border border-[#2d3b54] transition-all"
            title="Settings & Thresholds"
          >
            <Settings className="w-4 h-4 text-slate-400 hover:text-white" />
          </button>
        </div>

      </div>
    </header>
  );
}
