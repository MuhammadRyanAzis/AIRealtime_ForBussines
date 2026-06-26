import { useState, useEffect, useRef, useCallback } from 'react';
import { WS_BASE } from '../config';

export default function useDashboard(token, user, apiFetch) {
  const [stats, setStats] = useState([
    { name: "mrr", current_value: 0, mean_value: 0, min_value: 0, max_value: 0, prediction_next: null },
    { name: "cac", current_value: 0, mean_value: 0, min_value: 0, max_value: 0, prediction_next: null },
    { name: "churn_rate", current_value: 0, mean_value: 0, min_value: 0, max_value: 0, prediction_next: null }
  ]);
  const [metricsHistory, setMetricsHistory] = useState([]);
  const [predictionsHistory, setPredictionsHistory] = useState([]);
  const [wsLogs, setWsLogs] = useState([]);
  const [wsStatus, setWsStatus] = useState('connecting'); // 'connecting' | 'online' | 'offline'

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const maxLogs = 50;

  // Fetch initial summary data
  const fetchSummary = useCallback(async () => {
    try {
      const data = await apiFetch("/metrics/summary");
      if (data.stats && data.stats.length > 0) setStats(data.stats);
      if (data.recent_metrics) setMetricsHistory(data.recent_metrics);
      if (data.recent_predictions) setPredictionsHistory(data.recent_predictions);
    } catch (err) {
      console.error("Failed to fetch dashboard summary:", err);
    }
  }, [apiFetch]);

  // Setup WebSocket connection for live telemetry updates
  useEffect(() => {
    if (!token || !user) return;

    const connectWebSocket = () => {
      setWsStatus('connecting');
      const ws = new WebSocket(WS_BASE);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsStatus('online');
        console.log("WebSocket connected.");
        setWsLogs(prev => [{
          time: new Date().toLocaleTimeString(),
          message: "System link established. Listening to WebSocket broadcasts..."
        }, ...prev].slice(0, maxLogs));
      };

      ws.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        if (payload.type === 'tick') {
          const timestamp = new Date(payload.timestamp).toLocaleTimeString();
          
          setWsLogs(prev => [
            { 
              time: timestamp, 
              message: `Sinyal Waktu-Nyata: Pendapatan Bulanan (MRR) = $${payload.stats[0].current_value.toLocaleString()}, Biaya Iklan (CAC) = $${payload.stats[1].current_value.toLocaleString()}, Churn = ${payload.stats[2].current_value.toFixed(2)}%`
            }, 
            ...prev
          ].slice(0, maxLogs));

          setStats(payload.stats);

          if (payload.metrics && payload.metrics.length > 0) {
            setMetricsHistory(prev => {
              const updated = [...prev, ...payload.metrics];
              if (updated.length > 100) return updated.slice(updated.length - 100);
              return updated;
            });
          }

          if (payload.predictions && payload.predictions.length > 0) {
            setPredictionsHistory(prev => {
              const updated = [...prev, ...payload.predictions];
              if (updated.length > 40) return updated.slice(updated.length - 40);
              return updated;
            });
          }
        }
      };

      ws.onclose = () => {
        setWsStatus('offline');
        console.log("WebSocket disconnected. Attempting reconnect...");
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket();
        }, 5000);
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        ws.close();
      };
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, [token, user, fetchSummary]);

  // Combine metrics history and prediction data for chart processing
  const getChartData = useCallback((metricName) => {
    const actuals = metricsHistory
      .filter(m => m.metric_name === metricName)
      .map(m => ({
        time: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        actual: m.value,
        predicted: null
      }));

    const latestPredictions = predictionsHistory
      .filter(p => p.metric_name === metricName)
      .slice(-5)
      .map(p => ({
        time: new Date(p.target_timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + " (Forecast)",
        actual: null,
        predicted: p.predicted_value
      }));

    return [...actuals.slice(-20), ...latestPredictions];
  }, [metricsHistory, predictionsHistory]);

  return {
    stats,
    wsLogs,
    wsStatus,
    fetchSummary,
    getChartData
  };
}
