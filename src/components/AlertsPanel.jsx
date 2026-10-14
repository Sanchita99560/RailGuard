import React, { useEffect, useRef } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { 
  Bell, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  Trash2, 
  Volume2, 
  VolumeX,
  CheckCircle
} from 'lucide-react';

export default function AlertsPanel() {
  const { alerts, clearAlerts, audioAlertsEnabled, setAudioAlertsEnabled } = useTelemetry();
  const lastAlertIdRef = useRef(null);

  // Web Audio Synth Chime for Critical Safety Alerts
  useEffect(() => {
    if (!audioAlertsEnabled || alerts.length === 0) return;

    const newest = alerts[0];
    if (newest.id !== lastAlertIdRef.current && newest.severity === 'critical') {
      lastAlertIdRef.current = newest.id;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
          osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        }
      } catch (err) {
        // Audio context may be restricted by browser policy before first user gesture
      }
    }
  }, [alerts, audioAlertsEnabled]);

  const criticalCount = alerts.filter(a => a.severity === 'critical').length;
  const warningCount = alerts.filter(a => a.severity === 'warning').length;

  return (
    <div className="bg-[#121824] border border-[#1f293d] rounded-xl p-5 shadow-lg flex flex-col h-full">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1f293d]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-400">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 font-mono text-sm flex items-center gap-2">
              Recent Safety Alerts Log
              {alerts.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-mono rounded-full bg-rose-950 text-rose-300 border border-rose-500/40">
                  {alerts.length}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Deduplicated Real-time Event Stream
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAudioAlertsEnabled(!audioAlertsEnabled)}
            className={`p-1.5 rounded-lg border text-xs font-mono transition-colors ${
              audioAlertsEnabled 
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300' 
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
            title={audioAlertsEnabled ? 'Mute Audio Safety Chime' : 'Enable Audio Safety Chime'}
          >
            {audioAlertsEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={clearAlerts}
            disabled={alerts.length === 0}
            className="p-1.5 text-slate-400 hover:text-rose-400 bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors disabled:opacity-40"
            title="Clear All Alert Logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Alert Severity Counter Pills */}
      <div className="flex items-center gap-2 mb-3 font-mono text-xs">
        <span className="px-2.5 py-1 rounded-md bg-rose-950/60 border border-rose-500/40 text-rose-300 flex items-center gap-1.5">
          <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
          Critical: {criticalCount}
        </span>
        <span className="px-2.5 py-1 rounded-md bg-amber-950/60 border border-amber-500/40 text-amber-300 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          Warnings: {warningCount}
        </span>
      </div>

      {/* Alert Logs List */}
      <div className="flex-1 overflow-y-auto max-h-[360px] space-y-2 pr-1">
        {alerts.length > 0 ? (
          alerts.map(alert => (
            <div
              key={alert.id}
              className={`p-3 rounded-lg border transition-all text-xs font-mono flex items-start justify-between gap-3 ${
                alert.severity === 'critical'
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : alert.severity === 'warning'
                  ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                  : 'bg-blue-950/40 border-blue-500/40 text-blue-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {alert.severity === 'critical' && <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />}
                {alert.severity === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                {alert.severity === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />}

                <div>
                  <h4 className="font-bold text-slate-100 flex items-center gap-2">
                    {alert.title}
                  </h4>
                  <p className="text-[11px] text-slate-300/90 mt-0.5 leading-relaxed">
                    {alert.message}
                  </p>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 shrink-0 bg-[#0d1117] px-2 py-0.5 rounded border border-[#1f293d]">
                {alert.timestamp}
              </span>
            </div>
          ))
        ) : (
          <div className="h-48 flex flex-col items-center justify-center font-mono text-xs text-slate-500 gap-2 border border-dashed border-[#1f293d] rounded-lg">
            <CheckCircle className="w-8 h-8 text-emerald-500/40" />
            <span>No active safety alerts triggered</span>
          </div>
        )}
      </div>

    </div>
  );
}
