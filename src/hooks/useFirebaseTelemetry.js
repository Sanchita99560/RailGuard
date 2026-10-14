import { useState, useEffect, useRef } from 'react';
import { db, ref, onValue, isFirebaseConfigured, ensureAuthenticated } from '../config/firebase';

const STALE_THRESHOLD_MS = 10000; // 10 seconds timeout for stale/offline status

export function useFirebaseTelemetry(telemetryPath = 'railway/latest') {
  const [telemetry, setTelemetry] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [isConnected, setIsConnected] = useState(false); // Firebase RTDB server connection status
  const [isLoading, setIsLoading] = useState(isFirebaseConfigured);
  const [isPermissionDenied, setIsPermissionDenied] = useState(false);
  const [isStale, setIsStale] = useState(false);
  const [hasReceivedData, setHasReceivedData] = useState(false);
  const [error, setError] = useState(null);
  const [staleSeconds, setStaleSeconds] = useState(0);
  
  const lastUpdateRef = useRef(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setIsLoading(false);
      setError('Firebase configuration missing or invalid. Check .env.local file.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsPermissionDenied(false);

    let unsubscribeTelemetry = () => {};
    let unsubscribeConnected = () => {};

    // 1. Monitor Firebase RTDB Connection state (.info/connected)
    try {
      const connectedRef = ref(db, '.info/connected');
      unsubscribeConnected = onValue(
        connectedRef,
        (snap) => {
          const connected = Boolean(snap.val());
          setIsConnected(connected);
          if (!connected && hasReceivedData) {
            setIsOnline(false);
          }
        },
        (err) => {
          console.warn("[RailGuard] .info/connected listener error:", err.message);
        }
      );
    } catch (e) {
      console.warn("[RailGuard] Failed to attach .info/connected listener:", e);
    }

    // 2. Authenticate and Subscribe to telemetry path
    const startSubscription = async () => {
      // Attempt anonymous auth so auth != null for secure rules
      const authResult = await ensureAuthenticated();
      if (authResult.error && authResult.error.code === 'auth/operation-not-allowed') {
        console.warn("[RailGuard] Firebase Anonymous Auth is not enabled in Firebase Console.");
      }

      const telemetryRef = ref(db, telemetryPath);

      unsubscribeTelemetry = onValue(
        telemetryRef,
        (snapshot) => {
          setIsLoading(false);
          setError(null);
          setIsPermissionDenied(false);

          if (snapshot.exists()) {
            const data = snapshot.val();
            setTelemetry(data);
            setHasReceivedData(true);
            
            const now = Date.now();
            lastUpdateRef.current = now;
            setIsStale(false);
            setIsOnline(true);
            setStaleSeconds(0);
          } else {
            // Path exists in rules but currently has no data written by ESP32 yet
            setTelemetry(null);
            setHasReceivedData(false);
            setIsOnline(false);
          }
        },
        (err) => {
          setIsLoading(false);
          setIsOnline(false);
          
          const isPermDenied = 
            err.code === 'PERMISSION_DENIED' || 
            (err.message && err.message.toLowerCase().includes('permission_denied'));

          if (isPermDenied) {
            setIsPermissionDenied(true);
            setError('Permission Denied: Firebase Realtime Database rules rejected read access. Enable Anonymous Authentication in Firebase Console or check rules.');
          } else {
            setError(`Database subscription error: ${err.message}`);
          }
        }
      );
    };

    startSubscription();

    // 3. Heartbeat Ticker for Stale Data Detection
    const ticker = setInterval(() => {
      if (lastUpdateRef.current) {
        const elapsed = Math.floor((Date.now() - lastUpdateRef.current) / 1000);
        setStaleSeconds(elapsed);
        
        if (Date.now() - lastUpdateRef.current > STALE_THRESHOLD_MS) {
          setIsOnline(false);
          setIsStale(true);
        } else {
          setIsStale(false);
        }
      } else {
        setIsOnline(false);
      }
    }, 1000);

    return () => {
      unsubscribeTelemetry();
      unsubscribeConnected();
      clearInterval(ticker);
    };
  }, [telemetryPath]);

  return {
    telemetry,
    isOnline,
    isConnected,
    isLoading,
    isPermissionDenied,
    isStale,
    hasReceivedData,
    error,
    staleSeconds,
    isConfigured: isFirebaseConfigured
  };
}
