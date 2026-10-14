import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { X, Settings, Video, Bell, Sliders, ToggleLeft, ToggleRight, Save, RotateCcw } from 'lucide-react';

export default function SettingsModal() {
  const { 
    showSettings, 
    setShowSettings, 
    cameraUrl, 
    setCameraUrl,
    demoMode,
    setDemoMode,
    audioAlertsEnabled,
    setAudioAlertsEnabled
  } = useTelemetry();

  const [inputUrl, setInputUrl] = useState(cameraUrl);
  const [warningDist, setWarningDist] = useState(30);
  const [vibeThreshold, setVibeThreshold] = useState(2.5);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!showSettings) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setCameraUrl(inputUrl);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setShowSettings(false);
    }, 1000);
  };

  const handleResetDefaults = () => {
    setInputUrl('http://192.168.1.17/stream');
    setWarningDist(30);
    setVibeThreshold(2.5);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121824] border border-[#1f293d] rounded-xl max-w-xl w-full p-6 shadow-2xl space-y-6 relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1f293d]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-mono">
                RailGuard System Settings
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Stream URLs, Thresholds & Audio Configurations
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(false)}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs font-mono">
          
          {/* Camera URL setting */}
          <div className="space-y-1.5 bg-[#0d1117] p-3.5 rounded-lg border border-[#1f293d]">
            <label className="text-slate-200 font-bold flex items-center gap-2">
              <Video className="w-4 h-4 text-emerald-400" />
              ESP32-CAM Stream Endpoint URL
            </label>
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="http://192.168.1.17/stream"
              className="w-full bg-[#161d2a] border border-[#2d3b54] text-slate-100 px-3 py-2 rounded font-mono focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-400">
              Default is <code className="text-slate-300">http://192.168.1.17/stream</code>. Supports standard ESP32-CAM MJPEG endpoints.
            </p>
          </div>

          {/* Audio Chime toggle */}
          <div className="flex items-center justify-between bg-[#0d1117] p-3.5 rounded-lg border border-[#1f293d]">
            <div className="space-y-0.5">
              <span className="text-slate-200 font-bold flex items-center gap-2">
                <Bell className="w-4 h-4 text-cyan-400" />
                Audio Safety Alarm Chime
              </span>
              <p className="text-[11px] text-slate-400">
                Play synthesized Web Audio warning tones on critical safety events.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAudioAlertsEnabled(!audioAlertsEnabled)}
              className="text-slate-300 p-1"
            >
              {audioAlertsEnabled ? (
                <ToggleRight className="w-8 h-8 text-emerald-400" />
              ) : (
                <ToggleLeft className="w-8 h-8 text-slate-500" />
              )}
            </button>
          </div>

          {/* Demo Mode Toggle */}
          <div className="flex items-center justify-between bg-[#0d1117] p-3.5 rounded-lg border border-[#1f293d]">
            <div className="space-y-0.5">
              <span className="text-slate-200 font-bold flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Demo Mode Simulation
              </span>
              <p className="text-[11px] text-slate-400">
                Generate synthetic telemetry data tagged clearly as DEMO DATA.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDemoMode(!demoMode)}
              className="text-slate-300 p-1"
            >
              {demoMode ? (
                <ToggleRight className="w-8 h-8 text-amber-400" />
              ) : (
                <ToggleLeft className="w-8 h-8 text-slate-500" />
              )}
            </button>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#1f293d]">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="flex items-center gap-1.5 px-3 py-2 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Defaults</span>
            </button>

            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savedSuccess ? 'Saved Settings!' : 'Save Configurations'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
