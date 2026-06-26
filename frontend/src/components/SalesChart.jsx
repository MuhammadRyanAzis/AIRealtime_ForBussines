import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export default function SalesChart({ chartData }) {
  return (
    <div className="chart-card glass-panel">
      <h2 className="chart-title" style={{ marginBottom: '24px' }}>
        Grafik Tren & Prediksi AI Pendapatan Bulanan (MRR)
      </h2>
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="time" stroke="var(--color-text-muted)" fontSize={11} />
            <YAxis 
              stroke="var(--color-text-muted)" 
              fontSize={11} 
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="custom-tooltip">
                      <p className="custom-tooltip-title">{data.time}</p>
                      {data.actual !== null && (
                        <p className="custom-tooltip-item" style={{ color: 'var(--color-success)' }}>
                          MRR Aktual: <span>${data.actual.toLocaleString()}</span>
                        </p>
                      )}
                      {data.predicted !== null && (
                        <p className="custom-tooltip-item" style={{ color: 'var(--color-primary)' }}>
                          Prediksi AI: <span>${data.predicted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </p>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area type="monotone" dataKey="actual" stroke="var(--color-success)" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
            <Area type="monotone" dataKey="predicted" stroke="var(--color-primary)" strokeDasharray="4 4" fillOpacity={1} fill="url(#colorPred)" strokeWidth={1.5} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
