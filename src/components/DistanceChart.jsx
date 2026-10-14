import React, { useState, useEffect } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { Radar } from 'lucide-react';

export default function DistanceChart() {
  const { telemetry } = useTelemetry();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (telemetry?.distance === undefined) return;

    const timeLabel = telemetry.formattedTime || new Date().toLocaleTimeString().split(' ')[0];
    const newPoint = {
      time: timeLabel,
      distance: typeof telemetry.distance === 'number' ? telemetry.distance : 0
    };

    setHistory(prev => [...prev.slice(-25), newPoint]);
  }, [telemetry]);

  return (
    <div className="bg-[#121824] border border-[#1f293d] rounded-xl p-5 shadow-lg flex flex-col">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#1f293d]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400">
            <Radar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 font-mono text-sm">Obstacle Proximity Trend</h3>
            <p className="text-xs text-slate-400 font-mono">HC-SR04 Ultrasonic Distance (cm)</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="text-rose-400">--- Safety Stop (30cm)</span>
        </div>
      </div>

      <div className="h-64 w-full">
        {history.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 10, fontFamily: 'monospace' }} domain={[0, 200]} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0d1117', borderColor: '#1f293d', borderRadius: '8px', color: '#f8fafc', fontSize: '12px', fontFamily: 'monospace' }}
              />
              <ReferenceLine y={30} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'DANGER (30cm)', fill: '#ef4444', fontSize: 10, fontFamily: 'monospace' }} />
              <Line type="monotone" dataKey="distance" stroke="#10b981" strokeWidth={2} dot={false} activeDot={{ r: 5, fill: '#10b981' }} name="Distance (cm)" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center font-mono text-xs text-slate-500">
            Awaiting HC-SR04 distance telemetry stream...
          </div>
        )}
      </div>
    </div>
  );
}
