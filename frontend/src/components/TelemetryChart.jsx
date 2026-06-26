import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export default function TelemetryChart({ chartData }) {
  return (
    <div className="chart-card glass-panel">
      <div className="chart-title-bar">
        <h2 className="chart-title">Telemetry Projections & Real-Time actual records</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-secondary)' }}>
            <span style={{ width: '8px', height: '8px', background: 'var(--color-secondary)', borderRadius: '50%' }}></span>
            Actual
          </span>
          <span style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)' }}>
            <span style={{ width: '8px', height: '8px', border: '1px dashed var(--color-primary)', borderRadius: '50%' }}></span>
            Forecast
          </span>
        </div>
      </div>
      
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="time" stroke="var(--color-text-muted)" fontSize={11} />
            <YAxis stroke="var(--color-text-muted)" fontSize={11} domain={[0, 100]} />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="custom-tooltip">
                      <p className="custom-tooltip-title">{data.time}</p>
                      {data.actual !== null && (
                        <p className="custom-tooltip-item" style={{ color: 'var(--color-secondary)' }}>
                          Actual CPU: <span>{data.actual}%</span>
                        </p>
                      )}
                      {data.predicted !== null && (
                        <p className="custom-tooltip-item" style={{ color: 'var(--color-primary)' }}>
                          ML Forecast: <span>{data.predicted.toFixed(2)}%</span>
                        </p>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line type="monotone" dataKey="actual" stroke="var(--color-secondary)" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="predicted" stroke="var(--color-primary)" strokeDasharray="5 5" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
