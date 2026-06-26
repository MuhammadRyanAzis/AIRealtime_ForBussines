import React from 'react';
import { DollarSign, Users, Award, Zap, Clock } from 'lucide-react';

export default function FinancialMetricsGrid({ stats, customCashBalance, customBurnRate }) {
  const mrrStat = stats.find(s => s.name === 'mrr') || {};
  const cacStat = stats.find(s => s.name === 'cac') || {};
  const churnStat = stats.find(s => s.name === 'churn_rate') || {};

  const mrr = mrrStat.current_value || 0;
  const cac = cacStat.current_value || 0;
  const churnRate = churnStat.current_value || 1.0; // avoid 0

  // SaaS Constants (with custom overrides)
  const ARPU = 55; // Average Revenue Per User
  const MONTHLY_BURN_RATE = customBurnRate !== undefined ? customBurnRate : 12500; // Fixed monthly burn rate
  const INITIAL_CASH = customCashBalance !== undefined ? customCashBalance : 180000; // Initial Cash Balance

  // Calculated Metrics
  const arr = mrr * 12;
  const activeSubscribers = Math.round(mrr / ARPU);
  const ltv = Math.round(ARPU / (churnRate / 100));
  const ltvToCacRatio = cac > 0 ? (ltv / cac).toFixed(2) : '0.00';
  
  const netCashFlow = mrr - MONTHLY_BURN_RATE;
  
  let runwayText = 'N/A';
  if (netCashFlow >= 0) {
    runwayText = 'Kas Aman (Arus Kas Surplus)';
  } else {
    const monthlyDeficit = Math.abs(netCashFlow);
    const months = INITIAL_CASH / monthlyDeficit;
    runwayText = `${months.toFixed(1)} Bulan`;
  }

  const cacRecoveryMonths = (cac / ARPU).toFixed(1);

  // Health indicator styling for LTV:CAC
  let healthLabel = 'Danger';
  let healthColor = '#FF4E50'; // red
  if (parseFloat(ltvToCacRatio) >= 3.0) {
    healthLabel = 'Sangat Sehat';
    healthColor = '#00F5A0'; // green
  } else if (parseFloat(ltvToCacRatio) >= 1.5) {
    healthLabel = 'Perlu Perhatian';
    healthColor = '#FAD961'; // yellow
  }

  return (
    <div style={{ marginTop: '24px' }}>
      <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
        Metrik Kesehatan Bisnis Tambahan (Analisis Unit Ekonomi)
      </h2>
      <section className="stats-grid">
        {/* ARR & Subscribers Card */}
        <div className="stat-card glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="stat-header" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span style={{ fontWeight: '600', fontSize: '13px' }}>Proyeksi Pendapatan Tahunan (ARR)</span>
              <DollarSign className="text-[#00F5A0]" size={18} />
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '11px', lineHeight: '1.4', margin: '4px 0 0 0' }}>
              Estimasi total iuran jika bisnis berjalan stabil selama 12 bulan (MRR x 12).
            </p>
          </div>
          <div className="stat-value-container" style={{ margin: '12px 0' }}>
            <span className="stat-value" style={{ fontSize: '26px' }}>${arr.toLocaleString()}</span>
          </div>
          <div className="stat-footer-grid" style={{ gridTemplateColumns: '1fr', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
            <div className="stat-footer-item">
              <p className="stat-footer-label">Jumlah Pelanggan Aktif</p>
              <p className="stat-footer-val" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                <Users size={14} style={{ color: '#00F2FE' }} />
                <span>{activeSubscribers.toLocaleString()} pelanggan aktif</span>
              </p>
            </div>
          </div>
        </div>

        {/* LTV & CAC Ratio Card */}
        <div className="stat-card glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="stat-header" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span style={{ fontWeight: '600', fontSize: '13px' }}>Nilai Pelanggan Seumur Hidup (LTV)</span>
              <Award className="text-[#00F2FE]" size={18} />
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '11px', lineHeight: '1.4', margin: '4px 0 0 0' }}>
              Perkiraan total belanja satu pelanggan sebelum mereka berhenti berlangganan.
            </p>
          </div>
          <div className="stat-value-container" style={{ margin: '12px 0' }}>
            <span className="stat-value" style={{ fontSize: '26px' }}>${ltv.toLocaleString()}</span>
          </div>
          <div className="stat-footer-grid" style={{ gridTemplateColumns: '1fr', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
            <div className="stat-footer-item">
              <p className="stat-footer-label">Rasio Nilai Pelanggan vs Biaya Iklan (LTV:CAC)</p>
              <p className="stat-footer-val" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ fontWeight: '700' }}>{ltvToCacRatio}x</span>
                <span style={{ 
                  fontSize: '10px', 
                  padding: '2px 8px', 
                  borderRadius: '12px', 
                  background: `${healthColor}20`, 
                  border: `1px solid ${healthColor}`, 
                  color: healthColor 
                }}>
                  {healthLabel}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Cash Runway Card */}
        <div className="stat-card glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="stat-header" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span style={{ fontWeight: '600', fontSize: '13px' }}>Kas & Sisa Napas Bisnis (Runway)</span>
              <Zap className="text-[#FAD961]" size={18} />
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '11px', lineHeight: '1.4', margin: '4px 0 0 0' }}>
              Kas saat ini: ${INITIAL_CASH.toLocaleString()} | Biaya Ops: ${MONTHLY_BURN_RATE.toLocaleString()}/bln.
            </p>
          </div>
          <div className="stat-value-container" style={{ margin: '12px 0' }}>
            <span className="stat-value" style={{ fontSize: netCashFlow >= 0 ? '16px' : '26px' }}>
              {runwayText}
            </span>
          </div>
          <div className="stat-footer-grid" style={{ gridTemplateColumns: '1fr', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
            <div className="stat-footer-item">
              <p className="stat-footer-label">Selisih Kas Bersih Bulanan</p>
              <p className="stat-footer-val" style={{ color: netCashFlow >= 0 ? '#00F5A0' : '#FF4E50', fontSize: '12px' }}>
                {netCashFlow >= 0 ? 'Surplus ' : 'Defisit '}{netCashFlow >= 0 ? '+' : ''}${netCashFlow.toLocaleString()} / bulan
              </p>
            </div>
          </div>
        </div>

        {/* CAC Recovery Time Card */}
        <div className="stat-card glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="stat-header" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span style={{ fontWeight: '600', fontSize: '13px' }}>Waktu Balik Modal Biaya Iklan</span>
              <Clock className="text-[#FF4E50]" size={18} />
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '11px', lineHeight: '1.4', margin: '4px 0 0 0' }}>
              Waktu yang diperlukan untuk mengembalikan uang iklan dari satu pelanggan.
            </p>
          </div>
          <div className="stat-value-container" style={{ margin: '12px 0' }}>
            <span className="stat-value" style={{ fontSize: '26px' }}>{cacRecoveryMonths} Bulan</span>
          </div>
          <div className="stat-footer-grid" style={{ gridTemplateColumns: '1fr', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
            <div className="stat-footer-item">
              <p className="stat-footer-label">Tarif Langganan per User (ARPU)</p>
              <p className="stat-footer-val" style={{ fontSize: '12px' }}>${ARPU.toFixed(2)} / bulan</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
