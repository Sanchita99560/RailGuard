import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { X, Database, Terminal, ShieldCheck, Cpu, Code, Copy, Check, Lock, Key } from 'lucide-react';

export default function SetupGuideModal() {
  const { showSetupGuide, setShowSetupGuide } = useTelemetry();
  const [copiedSection, setCopiedSection] = useState(null);

  if (!showSetupGuide) return null;

  const copyToClipboard = (text, sectionKey) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const rulesCode = `{
  "rules": {
    "railway": {
      "latest": {
        ".read": "auth != null",
        ".write": "auth != null",
        ".validate": "newData.hasChildren(['distance', 'left_ir', 'right_ir', 'vibration', 'gps', 'motor_status', 'safety_stop'])"
      }
    }
  }
}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121824] border border-[#1f293d] rounded-xl max-w-4xl w-full p-6 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1f293d]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-mono">
                RailGuard Setup & Hardware Integration Guide
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Connect Real ESP32 Hardware & Secure Firebase Realtime Database
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowSetupGuide(false)}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step-by-Step Sections */}
        <div className="space-y-6 text-xs font-mono">
          
          {/* STEP 1: Enable Anonymous Authentication in Firebase */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-5 rounded-xl space-y-3">
            <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2 border-b border-[#1f293d] pb-2">
              <span className="w-5 h-5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/40 flex items-center justify-center text-[11px]">1</span>
              Enable Firebase Authentication (Anonymous or Email/Password)
            </h3>
            <p className="text-slate-300 leading-relaxed">
              Because our database rules enforce <code className="text-cyan-300 font-bold">auth != null</code> for privacy and security:
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-300 leading-relaxed pl-2">
              <li>In your <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="text-cyan-400 underline">Firebase Console</a>, open project <code className="text-cyan-300 font-bold">railgaurd-11d72</code>.</li>
              <li>Navigate to <strong>Build &gt; Authentication</strong> (click <em>Get Started</em> if not enabled).</li>
              <li>Under the <strong>Sign-in method</strong> tab, enable <strong>Anonymous</strong>.</li>
              <li>(Optional) You can also enable <strong>Email/Password</strong> and create a user account for your ESP32.</li>
            </ol>
            <div className="bg-[#161d2a] p-2.5 rounded border border-[#2d3b54] text-slate-300 text-[11px]">
              💡 <em>Why?</em> This allows both the dashboard and your ESP32 to safely acquire an authentication token without exposing public write/read permissions to the internet.
            </div>
          </div>

          {/* STEP 2: Deploy Secure Database Rules */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-5 rounded-xl space-y-3">
            <div className="flex items-center justify-between border-b border-[#1f293d] pb-2">
              <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-950 text-purple-400 border border-purple-500/40 flex items-center justify-center text-[11px]">2</span>
                Deploy Database Security Rules
              </h3>
              <button
                onClick={() => copyToClipboard(rulesCode, 'rules')}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-purple-400 transition-colors"
              >
                {copiedSection === 'rules' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSection === 'rules' ? 'Copied Rules' : 'Copy Rules'}</span>
              </button>
            </div>
            <p className="text-slate-300 leading-relaxed">
              In Firebase Console under <strong>Build &gt; Realtime Database &gt; Rules</strong>, paste the content of <code className="text-purple-300">database.rules.json</code>:
            </p>
            <pre className="bg-[#161d2a] p-3 rounded border border-[#2d3b54] text-purple-200 overflow-x-auto text-[11px]">
              {rulesCode}
            </pre>
          </div>

          {/* STEP 3: Flash ESP32 Firmware */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-5 rounded-xl space-y-3">
            <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2 border-b border-[#1f293d] pb-2">
              <span className="w-5 h-5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/40 flex items-center justify-center text-[11px]">3</span>
              Flash ESP32 Firmware
            </h3>
            <p className="text-slate-300 leading-relaxed">
              Open <code className="text-emerald-400">firmware/esp32_railguard/esp32_railguard.ino</code> in Arduino IDE.
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-300 leading-relaxed pl-2">
              <li>Libraries required: <code className="text-slate-200">Firebase-ESP-Client</code>, <code className="text-slate-200">Adafruit MPU6050</code>, <code className="text-slate-200">TinyGPSPlus</code>.</li>
              <li>Update <code className="text-emerald-300">WIFI_SSID</code> and <code className="text-emerald-300">WIFI_PASSWORD</code> with your local 2.4GHz Wi-Fi credentials.</li>
              <li>Your Firebase database URL (<code className="text-emerald-300">asia-southeast1.firebasedatabase.app</code>) and Web API key are already pre-filled.</li>
              <li>Upload to your ESP32 Dev Module and open Serial Monitor at <strong>115200 baud</strong>.</li>
            </ul>
          </div>

          {/* STEP 4: Camera Streaming */}
          <div className="bg-[#0d1117] border border-[#1f293d] p-5 rounded-xl space-y-3">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2 border-b border-[#1f293d] pb-2">
              <span className="w-5 h-5 rounded-full bg-amber-950 text-amber-400 border border-amber-500/40 flex items-center justify-center text-[11px]">4</span>
              ESP32-CAM MJPEG Video Stream
            </h3>
            <p className="text-slate-300 leading-relaxed">
              Flash <code className="text-amber-300">firmware/esp32_cam/esp32_cam.ino</code> to an ESP32-CAM (AI Thinker module). Once connected to your Wi-Fi, verify its local IP (default configured as <code className="text-amber-300">http://192.168.1.17/stream</code>). You can customize this IP in the Camera Panel or Settings modal.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="text-right pt-2 border-t border-[#1f293d]">
          <button
            onClick={() => setShowSetupGuide(false)}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-mono text-xs font-bold rounded-lg transition-colors"
          >
            Got It, Close Setup Guide
          </button>
        </div>

      </div>
    </div>
  );
}
