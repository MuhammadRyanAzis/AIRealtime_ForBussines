import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export default function FinancialCorrelationChart({ cacData, churnData }) {
  // Merge the two data arrays chronologically by index (since they tick together)
  const mergedData = cacData.map((cacItem, index) => {
    const churnItem = churnData[index] || {};
    const hasCac = cacItem.actual !== null ? cacItem.actual : cacItem.predicted;
    const hasChurn = churnItem.actual !== null ? churnItem.actual : churnItem.predicted;
    
    return {
      time: cacItem.time.replace(" (Forecast)", ""),
      cac: hasCac,
      churn: hasChurn,
      isForecast: cacItem.actual === null
    };
  });

  return (
    <div className="chart-card glass-panel">
      <div className="chart-title-bar">
        <h2 className="chart-title">Analisis Korelasi Biaya Iklan (CAC) vs. Tingkat Pembatalan (Churn)</h2>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)' }}>
            <span style={{ width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%' }}></span>
            Biaya Pemasaran (CAC)
          </span>
          <span style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-danger)' }}>
            <span style={{ width: '8px', height: '8px', background: 'var(--color-danger)', borderRadius: '50%' }}></span>
            Tingkat Churn (%)
          </span>
        </div>
      </div>
      
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mergedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="time" stroke="var(--color-text-muted)" fontSize={11} />
            
            {/* Left Y Axis for CAC */}
            <YAxis 
              yAxisId="left" 
              stroke="var(--color-primary)" 
              fontSize={11} 
              domain={['auto', 'auto']} 
              tickFormatter={(v) => `$${v}`}
            />
            
            {/* Right Y Axis for Churn Rate */}
            <YAxis 
              yAxisId="right" 
              orientation="right" 
              stroke="var(--color-danger)" 
              fontSize={11} 
              domain={[0, 'auto']} 
              tickFormatter={(v) => `${v}%`}
            />
            
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="custom-tooltip">
                      <p className="custom-tooltip-title">{data.time} {data.isForecast ? "(Prediksi)" : ""}</p>
                      <p className="custom-tooltip-item" style={{ color: 'var(--color-primary)' }}>
                        Biaya Iklan (CAC): <span>${data.cac ? data.cac.toFixed(2) : '0.00'}</span>
                      </p>
                      <p className="custom-tooltip-item" style={{ color: 'var(--color-danger)' }}>
                        Tingkat Churn: <span>{data.churn ? data.churn.toFixed(2) : '0.00'}%</span>
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            
            <Line yAxisId="left" type="monotone" dataKey="cac" stroke="var(--color-primary)" strokeWidth={2} dot={{ r: 2 }} />
            <Line yAxisId="right" type="monotone" dataKey="churn" stroke="var(--color-danger)" strokeWidth={2} dot={{ r: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
