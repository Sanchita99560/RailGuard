import React, { useState, useRef, useEffect } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { 
  Video, 
  RefreshCw, 
  Camera, 
  Maximize2, 
  AlertCircle, 
  CheckCircle2, 
  Settings,
  ShieldAlert,
  ExternalLink,
  Wifi,
  Globe
} from 'lucide-react';

export default function CameraPanel() {
  const { cameraUrl, setCameraUrl, setIsCamOnline, isCamOnline } = useTelemetry();
  
  const [streamError, setStreamError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [cacheBuster, setCacheBuster] = useState(Date.now());
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [tempUrl, setTempUrl] = useState(cameraUrl);
  const [snapshotCount, setSnapshotCount] = useState(0);

  const imgRef = useRef(null);

  const fullStreamUrl = `${cameraUrl}?t=${cacheBuster}`;

  const handleReload = () => {
    setIsLoading(true);
    setStreamError(false);
    setCacheBuster(Date.now());
  };

  const handleImageLoad = () => {
    setIsLoading(false);
    setStreamError(false);
    setIsCamOnline(true);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setStreamError(true);
    setIsCamOnline(false);
  };

  const handleSaveUrl = (e) => {
    e.preventDefault();
    setCameraUrl(tempUrl);
    setIsEditingUrl(false);
    handleReload();
  };

  const handleTakeSnapshot = () => {
    if (!imgRef.current || streamError) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = imgRef.current.naturalWidth || 640;
      canvas.height = imgRef.current.naturalHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
      
      const link = document.createElement('a');
      link.download = `RailGuard_Snapshot_${new Date().toISOString().replace(/[:.]/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setSnapshotCount(prev => prev + 1);
    } catch (err) {
      console.error("Snapshot capture failed:", err);
      alert("Snapshot failed. Note: Cross-origin restrictions on LAN stream may block canvas downloads directly.");
    }
  };

  const toggleFullscreen = () => {
    const el = document.getElementById('camera-feed-container');
    if (el) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        el.requestFullscreen();
      }
    }
  };

  return (
    <div className="bg-[#121824] border border-[#1f293d] rounded-xl p-5 shadow-lg flex flex-col h-full">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1f293d]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 font-mono text-sm flex items-center gap-2">
              ESP32-CAM Live Video Stream
              <span className={`w-2.5 h-2.5 rounded-full ${isCamOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Endpoint: <code className="text-slate-300">{cameraUrl}</code>
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setTempUrl(cameraUrl); setIsEditingUrl(!isEditingUrl); }}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors"
            title="Change Camera Stream IP/URL"
          >
            <Settings className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleReload}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors"
            title="Reload Video Stream"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleTakeSnapshot}
            disabled={streamError}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors disabled:opacity-50"
            title="Take Video Snapshot"
          >
            <Camera className="w-4 h-4 text-cyan-400" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1a2333] border border-[#2d3b54] rounded-lg transition-colors hidden sm:block"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline URL Editing Form */}
      {isEditingUrl && (
        <form onSubmit={handleSaveUrl} className="mb-4 p-3 bg-[#0d1117] border border-[#1f293d] rounded-lg flex gap-2">
          <input
            type="text"
            value={tempUrl}
            onChange={(e) => setTempUrl(e.target.value)}
            placeholder="http://192.168.1.17/stream"
            className="flex-1 bg-[#161d2a] border border-[#2d3b54] text-slate-100 text-xs font-mono px-3 py-1.5 rounded focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-medium rounded transition-colors"
          >
            Save IP
          </button>
          <button
            type="button"
            onClick={() => setIsEditingUrl(false)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs rounded transition-colors"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Video Stream Container */}
      <div 
        id="camera-feed-container"
        className="relative flex-1 bg-slate-950 border border-[#1f293d] rounded-lg overflow-hidden min-h-[260px] flex items-center justify-center group"
      >
        {/* Loading Spinner overlay */}
        {isLoading && !streamError && (
          <div className="absolute inset-0 bg-slate-950/80 z-10 flex flex-col items-center justify-center gap-2 font-mono text-xs text-slate-300">
            <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
            <span>Connecting to MJPEG stream...</span>
          </div>
        )}

        {/* Live Video Frame */}
        {!streamError ? (
          <img
            ref={imgRef}
            src={fullStreamUrl}
            alt="ESP32-CAM Rail Stream"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className="w-full h-full object-contain max-h-[420px]"
            crossOrigin="anonymous"
          />
        ) : (
          /* Stream Unavailable Warning Overlay */
          <div className="p-6 text-center max-w-md">
            <div className="inline-flex p-3 rounded-full bg-rose-950/80 text-rose-400 mb-3 border border-rose-500/40">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h4 className="font-mono font-bold text-rose-200 text-sm mb-1">
              ESP32-CAM Stream Unavailable
            </h4>
            <p className="text-xs text-slate-400 font-mono mb-4 leading-relaxed">
              Could not connect to MJPEG stream endpoint at <code className="text-rose-300">{cameraUrl}</code>.
            </p>

            {/* Honest LAN & Mixed Content Explanation */}
            <div className="bg-[#0d1117] border border-rose-900/40 p-3 rounded-lg text-left text-[11px] font-mono text-slate-300 space-y-2 mb-4">
              <div className="flex items-start gap-2">
                <Wifi className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span><strong>LAN Requirement:</strong> Private IPs like <code className="text-amber-300">192.168.1.17</code> are accessible only when your device and camera are on the same Wi-Fi network.</span>
              </div>
              <div className="flex items-start gap-2">
                <Globe className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span><strong>Mixed-Content (HTTP vs HTTPS):</strong> Browsers block unencrypted HTTP video frames when accessing an HTTPS dashboard. Use the local Express relay server (<code className="text-cyan-300">http://localhost:5000/api/camera-proxy</code>) or view over HTTP.</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={handleReload}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-semibold rounded-lg transition-colors"
              >
                Retry Stream Connection
              </button>
              <button
                onClick={() => setIsEditingUrl(true)}
                className="px-4 py-2 bg-[#1a2333] hover:bg-[#243047] text-slate-200 font-mono text-xs rounded-lg border border-[#2d3b54] transition-colors"
              >
                Update IP Address
              </button>
            </div>
          </div>
        )}

        {/* Live Stream Overlay HUD */}
        {!streamError && !isLoading && (
          <div className="absolute top-3 left-3 bg-slate-950/70 border border-slate-800 backdrop-blur px-2.5 py-1 rounded text-[10px] font-mono text-emerald-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span>LIVE MJPEG FEED</span>
          </div>
        )}
      </div>

    </div>
  );
}
