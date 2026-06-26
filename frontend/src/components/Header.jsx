import React from 'react';
import { LogOut, FileText } from 'lucide-react';

export default function Header({ fetchSummary, logout }) {
  return (
    <header className="header">
      <div>
        <h1 className="header-title">Analisis Keuangan Waktu-Nyata</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Pemantauan kesehatan bisnis otomatis menggunakan prediksi kecerdasan buatan (Linear Regression)
        </p>
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          className="btn-secondary" 
          style={{ display: 'flex', alignItems: 'center', gap: '8px', borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }} 
          onClick={() => window.print()}
        >
          <FileText size={16} />
          <span>Ekspor PDF</span>
        </button>
        <button className="btn-secondary" onClick={fetchSummary}>Segarkan Data</button>
        <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }} onClick={logout}>
          <LogOut size={16} />
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
}
