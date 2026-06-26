import React from 'react';
import { Activity, TrendingUp, User as UserIcon, LogOut } from 'lucide-react';

const getMetricIcon = (name) => {
  switch (name) {
    case 'mrr': return <TrendingUp className="text-[#00F5A0]" size={20} />;
    case 'cac': return <UserIcon className="text-[#00F2FE]" size={20} />;
    case 'churn_rate': return <LogOut className="text-[#FF4E50]" size={20} />;
    default: return <Activity className="text-white" size={20} />;
  }
};

const getMetricTitle = (name) => {
  switch (name) {
    case 'mrr': return "Pendapatan Bulanan Rutin (MRR)";
    case 'cac': return "Biaya Iklan per Pelanggan (CAC)";
    case 'churn_rate': return "Tingkat Pembatalan (Churn Rate)";
    default: return name;
  }
};

const getMetricDescription = (name) => {
  switch (name) {
    case 'mrr': return "Estimasi total biaya langganan yang terkumpul otomatis setiap bulan.";
    case 'cac': return "Rata-rata biaya pemasaran yang dikeluarkan untuk menggaet 1 pelanggan.";
    case 'churn_rate': return "Persentase pelanggan yang berhenti berlangganan bulan ini.";
    default: return "";
  }
};

const getMetricUnit = (name) => {
  return name === 'churn_rate' ? '%' : 'USD';
};

export default function StatCard({ item }) {
  const isUp = item.prediction_next !== null && item.prediction_next >= item.current_value;
  const diff = item.prediction_next !== null ? (item.prediction_next - item.current_value) : null;
  const unit = getMetricUnit(item.name);
  const isUSD = unit === 'USD';

  // Format main current value
  const displayVal = isUSD 
    ? `$${item.current_value.toLocaleString()}` 
    : `${item.current_value.toFixed(2)}%`;

  // Format stats values
  const displayMean = isUSD ? `$${item.mean_value.toLocaleString()}` : `${item.mean_value.toFixed(2)}%`;
  const displayMin = isUSD ? `$${item.min_value.toLocaleString()}` : `${item.min_value.toFixed(2)}%`;
  const displayMax = isUSD ? `$${item.max_value.toLocaleString()}` : `${item.max_value.toFixed(2)}%`;

  return (
    <div className="stat-card glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div className="stat-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <span style={{ fontWeight: '600', color: '#fff', fontSize: '14px' }}>{getMetricTitle(item.name)}</span>
          {getMetricIcon(item.name)}
        </div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '11px', lineHeight: '1.4', margin: '4px 0 0 0' }}>
          {getMetricDescription(item.name)}
        </p>
      </div>

      <div className="stat-value-container" style={{ margin: '16px 0 8px 0' }}>
        <span className="stat-value" style={{ fontSize: '32px', fontWeight: '700' }}>{displayVal}</span>
      </div>

      <div style={{ marginBottom: '16px', minHeight: '20px' }}>
        {item.prediction_next !== null ? (
          <span className={`stat-prediction ${isUp ? 'up' : 'down'}`}>
            <TrendingUp size={12} style={{ transform: isUp ? 'none' : 'rotate(90deg)' }} />
            <span>
              Prediksi AI (+10d): {isUSD ? `$${item.prediction_next.toLocaleString()}` : `${item.prediction_next.toFixed(2)}%`} ({isUp ? '+' : ''}{diff !== null ? diff.toFixed(1) : ''})
            </span>
          </span>
        ) : (
          <span className="stat-prediction" style={{ color: 'var(--color-text-muted)', background: 'transparent', borderColor: 'transparent', padding: '0' }}>
            Mengumpulkan data latih ML...
          </span>
        )}
      </div>

      <div className="stat-footer-grid" style={{ borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '12px' }}>
        <div className="stat-footer-item">
          <p className="stat-footer-label">Rata-rata</p>
          <p className="stat-footer-val">{displayMean}</p>
        </div>
        <div className="stat-footer-item">
          <p className="stat-footer-label">Terendah</p>
          <p className="stat-footer-val">{displayMin}</p>
        </div>
        <div className="stat-footer-item">
          <p className="stat-footer-label">Tertinggi</p>
          <p className="stat-footer-val">{displayMax}</p>
        </div>
      </div>
    </div>
  );
}
