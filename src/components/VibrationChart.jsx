import React, { useState, useEffect } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Activity } from 'lucide-react';

export default function VibrationChart() {
  const { telemetry } = useTelemetry();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!telemetry?.vibration) return;

    const timeLabel = telemetry.formattedTime || new Date().toLocaleTimeString().split(' ')[0];
    const newPoint = {
      time: timeLabel,
      x: telemetry.vibration.x ?? 0,
      y: telemetry.vibration.y ?? 0,
      z: telemetry.vibration.z ?? 0,
      magnitude: telemetry.vibration.magnitude ?? 0
    };

    setHistory(prev => [...prev.slice(-25), newPoint]);
  }, [telemetry]);

  return (
    <div className="bg-[#121824] border border-[#1f293d] rounded-xl p-5 shadow-lg flex flex-col">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#1f293d]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-purple-950/60 border border-purple-500/30 text-purple-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 font-mono text-sm">MPU6050 Vibration Monitor</h3>
            <p className="text-xs text-slate-400 font-mono">Real-time 3-Axis Accelerometer (m/s²)</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="flex items-center gap-1 text-purple-400">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Magnitude
          </span>
          <span className="flex items-center gap-1 text-cyan-400">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Z-Axis
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        {history.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="vibeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="zGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 10, fontFamily: 'monospace' }} domain={['auto', 'auto']} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0d1117', borderColor: '#1f293d', borderRadius: '8px', color: '#f8fafc', fontSize: '12px', fontFamily: 'monospace' }}
              />
              <Area type="monotone" dataKey="magnitude" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#vibeGrad)" name="Magnitude (g)" />
              <Area type="monotone" dataKey="z" stroke="#22d3ee" strokeWidth={1.5} fillOpacity={1} fill="url(#zGrad)" name="Z-Accel" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center font-mono text-xs text-slate-500">
            Awaiting MPU6050 telemetry stream...
          </div>
        )}
      </div>
    </div>
  );
}
