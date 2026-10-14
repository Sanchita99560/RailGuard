import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { X, Cpu, Zap, Radio, Sliders, MapPin, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function PinoutModal() {
  const { showPinout, setShowPinout } = useTelemetry();

  if (!showPinout) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121824] border border-[#1f293d] rounded-xl max-w-3xl w-full p-6 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1f293d]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-400">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-mono">
                ESP32 Hardware Pin Mapping & Wiring Guide
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                RailGuard Car Microcontroller Pinout Reference
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPinout(false)}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pinout Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          
          {/* HC-SR04 Ultrasonic Distance Sensor */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-4 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-emerald-400 font-bold border-b border-[#1f293d] pb-2">
              <span className="flex items-center gap-1.5">
                <Radio className="w-4 h-4" /> HC-SR04 Distance Sensor
              </span>
              <span className="text-[10px] bg-emerald-950 px-2 py-0.5 rounded text-emerald-300">5V Power</span>
            </div>
            <ul className="space-y-1 text-slate-300">
              <li className="flex justify-between"><span>TRIG Pin:</span> <code className="text-emerald-400 font-bold">GPIO 5</code></li>
              <li className="flex justify-between"><span>ECHO Pin:</span> <code className="text-emerald-400 font-bold">GPIO 18</code></li>
              <li className="flex justify-between text-[11px] text-amber-300/90 pt-1">
                <span>⚠️ Resistor Divider:</span> <span>1kΩ / 2kΩ (5V to 3.3V)</span>
              </li>
            </ul>
          </div>

          {/* MPU6050 Vibration / Accel Sensor */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-4 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-purple-400 font-bold border-b border-[#1f293d] pb-2">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-4 h-4" /> MPU6050 Vibration (I2C)
              </span>
              <span className="text-[10px] bg-purple-950 px-2 py-0.5 rounded text-purple-300">3.3V Power</span>
            </div>
            <ul className="space-y-1 text-slate-300">
              <li className="flex justify-between"><span>SDA (Data):</span> <code className="text-purple-400 font-bold">GPIO 21</code></li>
              <li className="flex justify-between"><span>SCL (Clock):</span> <code className="text-purple-400 font-bold">GPIO 22</code></li>
              <li className="flex justify-between text-[11px] text-slate-400 pt-1">
                <span>Protocol:</span> <span>I2C Bus (0x68)</span>
              </li>
            </ul>
          </div>

          {/* Dual FC-51 IR Sensors */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-4 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-cyan-400 font-bold border-b border-[#1f293d] pb-2">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-4 h-4" /> FC-51 IR Track Sensors
              </span>
              <span className="text-[10px] bg-cyan-950 px-2 py-0.5 rounded text-cyan-300">Digital Inputs</span>
            </div>
            <ul className="space-y-1 text-slate-300">
              <li className="flex justify-between"><span>Left IR Output:</span> <code className="text-cyan-400 font-bold">GPIO 19</code></li>
              <li className="flex justify-between"><span>Right IR Output:</span> <code className="text-cyan-400 font-bold">GPIO 23</code></li>
              <li className="flex justify-between text-[11px] text-slate-400 pt-1">
                <span>Logic:</span> <span>HIGH = Gap / Derail Risk</span>
              </li>
            </ul>
          </div>

          {/* NEO-6M GPS Module */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-4 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-blue-400 font-bold border-b border-[#1f293d] pb-2">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> NEO-6M GPS Module
              </span>
              <span className="text-[10px] bg-blue-950 px-2 py-0.5 rounded text-blue-300">Hardware Serial2</span>
            </div>
            <ul className="space-y-1 text-slate-300">
              <li className="flex justify-between"><span>ESP32 RX2 (from GPS TX):</span> <code className="text-blue-400 font-bold">GPIO 16</code></li>
              <li className="flex justify-between"><span>ESP32 TX2 (to GPS RX):</span> <code className="text-blue-400 font-bold">GPIO 17</code></li>
              <li className="flex justify-between text-[11px] text-slate-400 pt-1">
                <span>Baud Rate:</span> <span>9600 NMEA</span>
              </li>
            </ul>
          </div>

          {/* L298N Motor Driver */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-4 rounded-lg space-y-2 md:col-span-2">
            <div className="flex items-center justify-between text-amber-400 font-bold border-b border-[#1f293d] pb-2">
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4" /> L298N Dual Motor Driver
              </span>
              <span className="text-[10px] bg-amber-950 px-2 py-0.5 rounded text-amber-300">12V Battery Power</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-slate-300 pt-1">
              <div><span>ENA (PWM A):</span> <code className="text-amber-400 font-bold ml-1">GPIO 25</code></div>
              <div><span>IN1:</span> <code className="text-amber-400 font-bold ml-1">GPIO 13</code></div>
              <div><span>IN2:</span> <code className="text-amber-400 font-bold ml-1">GPIO 14</code></div>
              <div><span>ENB (PWM B):</span> <code className="text-amber-400 font-bold ml-1">GPIO 26</code></div>
              <div><span>IN3:</span> <code className="text-amber-400 font-bold ml-1">GPIO 27</code></div>
              <div><span>IN4:</span> <code className="text-amber-400 font-bold ml-1">GPIO 32</code></div>
            </div>
          </div>

        </div>

        {/* Safety Note */}
        <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-lg p-3 text-xs font-mono text-emerald-300 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong>Buzzer Disabled:</strong> Per system specification, direct buzzer hardware control remains disabled. Sound safety warnings are rendered via Web Audio in the dashboard UI.
          </span>
        </div>

        <div className="text-right">
          <button
            onClick={() => setShowPinout(false)}
            className="px-5 py-2 bg-[#1a2333] hover:bg-[#243047] text-white font-mono text-xs rounded-lg border border-[#2d3b54] transition-colors"
          >
            Close Pinout Reference
          </button>
        </div>

      </div>
    </div>
  );
}
