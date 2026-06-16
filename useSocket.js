import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

export function useSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [liveMetrics, setLiveMetrics] = useState(null);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [liveAnomalies, setLiveAnomalies] = useState([]);

  useEffect(() => {
    const url = process.env.REACT_APP_WS || window.location.origin;
    socketRef.current = io(url, { transports: ['websocket', 'polling'] });

    socketRef.current.on('connect', () => setConnected(true));
    socketRef.current.on('disconnect', () => setConnected(false));

    socketRef.current.on('metrics', data => setLiveMetrics(data));

    socketRef.current.on('alert', alert => {
      setLiveAlerts(prev => [alert, ...prev].slice(0, 50));
    });

    socketRef.current.on('anomaly', anomaly => {
      setLiveAnomalies(prev => [anomaly, ...prev].slice(0, 100));
    });

    return () => socketRef.current?.disconnect();
  }, []);

  return { connected, liveMetrics, liveAlerts, liveAnomalies };
}
