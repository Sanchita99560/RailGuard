import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useFirebaseTelemetry } from '../hooks/useFirebaseTelemetry';
import { generateDemoTelemetry } from '../utils/demoGenerator';
import { processTelemetryAlerts } from '../utils/alertEngine';
import { isFirebaseConfigured } from '../config/firebase';

const TelemetryContext = createContext();

export function TelemetryProvider({ children }) {
  // Real-time Firebase connection to railway/latest
  const firebaseState = useFirebaseTelemetry('railway/latest');
  
  // Demo Mode state: Defaults to FALSE when Firebase credentials are configured.
  // Never automatically forces fake data when configured.
  const [demoMode, setDemoMode] = useState(false);
  const [demoData, setDemoData] = useState(null);
  
  // Camera settings
  const defaultCamUrl = import.meta.env.VITE_ESP32_CAM_URL || 'http://192.168.1.17/stream';
  const [cameraUrl, setCameraUrl] = useState(() => {
    return localStorage.getItem('railguard_cam_url') || defaultCamUrl;
  });
  const [isCamOnline, setIsCamOnline] = useState(false);

  // Alerts state
  const [alerts, setAlerts] = useState([]);
  
  // Modal visibility states
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [showPinout, setShowPinout] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Audio alarm toggle
  const [audioAlertsEnabled, setAudioAlertsEnabled] = useState(true);

  // Update localStorage when camera URL changes
  useEffect(() => {
    localStorage.setItem('railguard_cam_url', cameraUrl);
  }, [cameraUrl]);

  // Demo mode ticker (active only when user explicitly toggles Demo Mode)
  useEffect(() => {
    if (!demoMode) {
      setDemoData(null);
      return;
    }
    
    // Immediate initial push
    setDemoData(generateDemoTelemetry());

    const interval = setInterval(() => {
      setDemoData(generateDemoTelemetry());
    }, 1500);

    return () => clearInterval(interval);
  }, [demoMode]);

  // Active Telemetry determination:
  // When not in Demo Mode, activeTelemetry is STRICTLY the real Firebase telemetry (or null).
  // We NEVER substitute fake readings into activeTelemetry!
  const activeTelemetry = demoMode ? demoData : firebaseState.telemetry;

  const isSystemOnline = demoMode ? true : firebaseState.isOnline;

  // Process Alerts whenever active telemetry updates
  useEffect(() => {
    if (activeTelemetry) {
      setAlerts(prev => processTelemetryAlerts(activeTelemetry, isSystemOnline, prev));
    }
  }, [activeTelemetry, isSystemOnline]);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const value = {
    // Real Telemetry & Connection States
    telemetry: activeTelemetry,
    isOnline: isSystemOnline,
    isConnected: firebaseState.isConnected,
    isLoading: firebaseState.isLoading && !demoMode,
    isPermissionDenied: firebaseState.isPermissionDenied && !demoMode,
    isStale: firebaseState.isStale && !demoMode,
    hasReceivedData: firebaseState.hasReceivedData,
    error: firebaseState.error,
    staleSeconds: firebaseState.staleSeconds,
    isConfigured: firebaseState.isConfigured,

    // Mode controls
    demoMode,
    setDemoMode,

    // Camera settings
    cameraUrl,
    setCameraUrl,
    isCamOnline,
    setIsCamOnline,

    // Alerts
    alerts,
    clearAlerts,
    audioAlertsEnabled,
    setAudioAlertsEnabled,

    // Modals
    showSetupGuide,
    setShowSetupGuide,
    showPinout,
    setShowPinout,
    showSettings,
    setShowSettings
  };

  return (
    <TelemetryContext.Provider value={value}>
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry() {
  const context = useContext(TelemetryContext);
  if (!context) {
    throw new Error('useTelemetry must be used within a TelemetryProvider');
  }
  return context;
}
