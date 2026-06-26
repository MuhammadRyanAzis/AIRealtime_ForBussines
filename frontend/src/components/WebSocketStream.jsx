import React from 'react';
import { Terminal } from 'lucide-react';

export default function WebSocketStream({ wsLogs }) {
  return (
    <div className="ticker-card glass-panel">
      <h2 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <Terminal size={18} className="text-[#00F2FE]" />
        <span>Aliran Data Finansial Langsung</span>
      </h2>
      <div className="ticker-logs">
        {wsLogs.length === 0 ? (
          <div style={{ color: 'var(--color-text-muted)', fontSize: '13px', textAlign: 'center', marginTop: '40px' }}>
            Menunggu sinyal data dari server...
          </div>
        ) : (
          wsLogs.map((log, index) => (
            <div key={index} className="ticker-item">
              <span className="ticker-time">{log.time}</span>
              <span style={{ color: 'var(--color-text-secondary)', marginLeft: '10px' }}>{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
