import React, { useEffect } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Satellite, Radio, AlertCircle } from 'lucide-react';

// Custom Train Icon for Leaflet map
const trainIcon = L.divIcon({
  className: 'custom-train-marker',
  html: `
    <div style="
      background-color: #10b981;
      border: 2px solid #ffffff;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 15px rgba(16, 185, 129, 0.8);
    ">
      <span style="font-size: 13px; color: #000;">🚆</span>
    </div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13]
});

// Component to dynamically auto-center map when GPS coordinates update
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1] && center[0] !== 0 && center[1] !== 0) {
      map.flyTo(center, map.getZoom(), { animate: true, duration: 1 });
    }
  }, [center, map]);
  return null;
}

export default function GpsMap() {
  const { telemetry, demoMode } = useTelemetry();
  
  // Real coordinates check (no fake Delhi coords when real GPS is absent!)
  const hasGpsData = Boolean(telemetry?.gps);
  const rawLat = telemetry?.gps?.lat;
  const rawLng = telemetry?.gps?.lng;
  const sats = telemetry?.gps?.sats ?? 0;
  const speed = telemetry?.gps?.speed_kmh ?? 0;
  
  // GPS fix is valid only if non-zero and explicitly marked has_fix != false
  const hasValidFix = Boolean(
    hasGpsData && 
    typeof rawLat === 'number' && 
    typeof rawLng === 'number' && 
    (rawLat !== 0 || rawLng !== 0) &&
    (telemetry.gps.has_fix !== false)
  );

  // Default display center: if real fix exists use it, or if in demoMode use demo position, otherwise fallback default map view
  const defaultCenter = [28.6139, 77.2090];
  const position = hasValidFix ? [rawLat, rawLng] : (demoMode ? defaultCenter : defaultCenter);

  return (
    <div className="bg-[#121824] border border-[#1f293d] rounded-xl p-5 shadow-lg flex flex-col h-full font-mono">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1f293d]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-sm">NEO-6M GPS Track Position</h3>
            <p className="text-xs text-slate-400">UART RX (GPIO16) / TX (GPIO17)</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
            hasValidFix || demoMode
              ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40' 
              : 'bg-slate-900 text-slate-400 border-slate-700'
          }`}>
            <Satellite className="w-3 h-3 text-cyan-400" />
            {hasGpsData ? `${sats} SATS` : '-- SATS'}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
            {hasValidFix ? `${speed.toFixed(1)} km/h` : '-- km/h'}
          </span>
        </div>
      </div>

      {/* Map Display Container */}
      <div className="relative flex-1 min-h-[300px] rounded-lg overflow-hidden border border-[#1f293d]">
        {typeof window !== 'undefined' && (
          <MapContainer
            center={position}
            zoom={hasValidFix ? 16 : 14}
            scrollWheelZoom={false}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            
            {/* Show real train marker ONLY if genuine GPS fix or Demo Mode is active */}
            {(hasValidFix || demoMode) && (
              <Marker position={position} icon={trainIcon}>
                <Popup>
                  <div className="text-xs">
                    <div className="font-bold text-emerald-400 mb-1">
                      {demoMode ? '🚆 RailGuard (DEMO TRACK)' : '🚆 RailGuard Car'}
                    </div>
                    <div>Lat: {position[0].toFixed(6)}</div>
                    <div>Lng: {position[1].toFixed(6)}</div>
                    <div>Speed: {speed} km/h</div>
                    {demoMode && <div className="text-amber-400 mt-1 font-bold">DEMO DATA</div>}
                  </div>
                </Popup>
              </Marker>
            )}

            {hasValidFix && <MapUpdater center={position} />}
          </MapContainer>
        )}

        {/* Overlay when GPS Fix is not available */}
        {!hasValidFix && !demoMode && (
          <div className="absolute inset-0 z-[400] bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <div className="p-3 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 mb-3 animate-pulse">
              <Radio className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-slate-200 text-sm mb-1">
              Awaiting Real GPS Fix
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mb-3">
              {hasGpsData 
                ? `NEO-6M module is searching for satellite lock (${sats} satellites detected). Position marker will appear once 3D fix is acquired.`
                : 'No GPS telemetry received from ESP32 on GPIO16/17 yet. Ensure GPS antenna has clear line of sight to open sky.'}
            </p>
            <div className="px-3 py-1 rounded bg-[#0d1117] border border-[#1f293d] text-[11px] text-slate-400">
              Zero fake coordinates rendered • Hardware Serial2 Active
            </div>
          </div>
        )}

        {/* Floating Coordinate HUD */}
        {(hasValidFix || demoMode) && (
          <div className="absolute bottom-3 left-3 z-[400] bg-[#0d1117]/90 border border-[#1f293d] backdrop-blur px-3 py-1.5 rounded-lg text-xs text-slate-300 shadow-md">
            <div className="flex items-center gap-2">
              <Navigation className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>{position[0].toFixed(6)}, {position[1].toFixed(6)}</span>
              {demoMode && <span className="text-amber-400 text-[10px]">[DEMO]</span>}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
