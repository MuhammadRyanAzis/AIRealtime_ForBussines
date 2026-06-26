import React, { useState } from 'react';
import { ShieldAlert, Users, TrendingUp, DollarSign, Zap } from 'lucide-react';

export default function ScenarioSimulator({ stats, cashBalance, burnRate }) {
  const mrrStat = stats.find(s => s.name === 'mrr') || {};
  const cacStat = stats.find(s => s.name === 'cac') || {};
  const churnStat = stats.find(s => s.name === 'churn_rate') || {};

  const currentMrr = mrrStat.current_value || 0;
  const currentCac = cacStat.current_value || 0;
  const currentChurn = churnStat.current_value || 1.0;

  // Simulator Sliders State
  const [newHires, setNewHires] = useState(0); // 0 to 10 employees
  const [adSpendChange, setAdSpendChange] = useState(0); // in percent (-50% to +100%)
  const [priceAdjust, setPriceAdjust] = useState(0); // in percent (-20% to +50%)

  // Constants
  const salaryPerEmployee = 5000; // Average monthly salary for a new hire

  // Calculates new simulated parameters
  // 1. Burn Rate: increases by hires
  const simulatedBurnRate = burnRate + (newHires * salaryPerEmployee);

  // 2. MRR: 
  // - Affected by price adjustment (e.g. +10% price increases current MRR by 10%)
  // - Affected by ad spend (e.g. +50% ad spend increases MRR by 15% due to more conversion, -50% ad spend reduces MRR growth by 15%)
  const priceMultiplier = 1 + (priceAdjust / 100);
  const marketingMrrGrowthMultiplier = 1 + ((adSpendChange * 0.3) / 100); // 30% conversion efficiency
  const simulatedMrr = currentMrr * priceMultiplier * marketingMrrGrowthMultiplier;

  // 3. CAC:
  // - Higher ad spend scales ad auctions and increases CAC (e.g. +50% ad spend increases CAC by 20%)
  const simulatedCac = currentCac * (1 + ((adSpendChange * 0.4) / 100)); // 40% auction inflation efficiency

  // 4. Net Cash Flow & Runway
  const currentNetCashFlow = currentMrr - burnRate;
  const simulatedNetCashFlow = simulatedMrr - simulatedBurnRate;

  let currentRunwayText = 'Kas Aman (Surplus)';
  let simulatedRunwayText = 'Kas Aman (Surplus)';
  let currentRunwayValue = Infinity;
  let simulatedRunwayValue = Infinity;

  if (currentNetCashFlow < 0) {
    currentRunwayValue = cashBalance / Math.abs(currentNetCashFlow);
    currentRunwayText = `${currentRunwayValue.toFixed(1)} Bulan`;
  }

  if (simulatedNetCashFlow < 0) {
    simulatedRunwayValue = cashBalance / Math.abs(simulatedNetCashFlow);
    simulatedRunwayText = `${simulatedRunwayValue.toFixed(1)} Bulan`;
  }

  // Calculate net impact
  const isRunwayImproved = simulatedRunwayValue > currentRunwayValue || (simulatedNetCashFlow >= 0 && currentNetCashFlow < 0);
  const isRunwayWorse = simulatedRunwayValue < currentRunwayValue || (simulatedNetCashFlow < 0 && currentNetCashFlow >= 0);

  let runwayDiffLabel = '';
  let runwayDiffColor = '#9CA3AF'; // neutral
  if (currentNetCashFlow < 0 && simulatedNetCashFlow < 0) {
    const diff = simulatedRunwayValue - currentRunwayValue;
    if (diff > 0) {
      runwayDiffLabel = ` (+${diff.toFixed(1)} bulan)`;
      runwayDiffColor = '#00F5A0'; // better
    } else if (diff < 0) {
      runwayDiffLabel = ` (${diff.toFixed(1)} bulan)`;
      runwayDiffColor = '#FF4E50'; // worse
    }
  } else if (currentNetCashFlow < 0 && simulatedNetCashFlow >= 0) {
    runwayDiffLabel = ' (Surplus Baru!)';
    runwayDiffColor = '#00F5A0';
  } else if (currentNetCashFlow >= 0 && simulatedNetCashFlow < 0) {
    runwayDiffLabel = ' (Menjadi Defisit!)';
    runwayDiffColor = '#FF4E50';
  }

  return (
    <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(20, 25, 40, 0.65)' }}>
      <h2 style={{ color: '#FAD961', fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <TrendingUp size={20} className="text-[#FAD961]" />
        <span>Simulator Skenario Bisnis ("What-If")</span>
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Left Side: Sliders */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Sliders 1: Hiring */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Users size={14} style={{ color: '#00F2FE' }} /> Rekrutmen Tim Baru
              </span>
              <span style={{ color: '#00F2FE', fontWeight: '600' }}>+{newHires} Karyawan</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="10" 
              value={newHires}
              onChange={(e) => setNewHires(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: '#00F2FE', cursor: 'pointer' }}
            />
            <span style={{ color: 'var(--color-text-muted)', fontSize: '10px' }}>
              * Menambah Burn Rate sebesar ${(newHires * salaryPerEmployee).toLocaleString()}/bln ($5,000/karyawan)
            </span>
          </div>

          {/* Sliders 2: Ad Spend */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp size={14} style={{ color: '#00F5A0' }} /> Perubahan Budget Iklan
              </span>
              <span style={{ color: adSpendChange >= 0 ? '#00F5A0' : '#FF4E50', fontWeight: '600' }}>
                {adSpendChange >= 0 ? '+' : ''}{adSpendChange}%
              </span>
            </div>
            <input 
              type="range" 
              min="-50" 
              max="100" 
              step="5"
              value={adSpendChange}
              onChange={(e) => setAdSpendChange(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: adSpendChange >= 0 ? '#00F5A0' : '#FF4E50', cursor: 'pointer' }}
            />
            <span style={{ color: 'var(--color-text-muted)', fontSize: '10px' }}>
              * Menambah target konversi (MRR naik), namun inflasi biaya lelang iklan (CAC) naik.
            </span>
          </div>

          {/* Sliders 3: Price Adjustment */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <DollarSign size={14} style={{ color: '#FAD961' }} /> Penyesuaian Harga Produk
              </span>
              <span style={{ color: priceAdjust >= 0 ? '#00F5A0' : '#FF4E50', fontWeight: '600' }}>
                {priceAdjust >= 0 ? '+' : ''}{priceAdjust}%
              </span>
            </div>
            <input 
              type="range" 
              min="-20" 
              max="50" 
              step="5"
              value={priceAdjust}
              onChange={(e) => setPriceAdjust(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: priceAdjust >= 0 ? '#00F5A0' : '#FF4E50', cursor: 'pointer' }}
            />
            <span style={{ color: 'var(--color-text-muted)', fontSize: '10px' }}>
              * Mengubah harga langganan bulanan rata-rata yang dibayar pelanggan.
            </span>
          </div>
        </div>

        {/* Right Side: Impact Output */}
        <div style={{ 
          background: 'rgba(255,255,255,0.02)', 
          border: '1px solid rgba(255,255,255,0.05)', 
          borderRadius: '8px', 
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <h4 style={{ color: '#fff', fontSize: '13px', fontWeight: '600', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
              PROYEKSI DAMPAK SKENARIO:
            </h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* Cash burn comparisons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Burn Rate Bulanan:</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>
                  ${burnRate.toLocaleString()} ➜ <span style={{ color: '#00F2FE', fontWeight: '600' }}>${simulatedBurnRate.toLocaleString()}</span>
                </span>
              </div>
              
              {/* MRR comparisons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>MRR Pendapatan:</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>
                  ${Math.round(currentMrr).toLocaleString()} ➜ <span style={{ color: '#00F5A0', fontWeight: '600' }}>${Math.round(simulatedMrr).toLocaleString()}</span>
                </span>
              </div>

              {/* CAC comparisons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>CAC Biaya Iklan:</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>
                  ${Math.round(currentCac).toLocaleString()} ➜ <span style={{ color: '#FAD961', fontWeight: '600' }}>${Math.round(simulatedCac).toLocaleString()}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Runway Impact Display */}
          <div style={{ 
            marginTop: '16px', 
            padding: '12px', 
            background: 'rgba(0,0,0,0.2)', 
            borderRadius: '6px',
            borderLeft: '4px solid',
            borderColor: isRunwayWorse ? '#FF4E50' : (isRunwayImproved ? '#00F5A0' : '#9CA3AF')
          }}>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Sisa Napas Kas Baru (Runway):
            </p>
            <h3 style={{ 
              color: '#fff', 
              fontSize: '20px', 
              fontWeight: '700', 
              fontFamily: 'var(--font-mono)',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'baseline',
              gap: '4px'
            }}>
              {simulatedRunwayText}
              <span style={{ fontSize: '12px', color: runwayDiffColor, fontWeight: 'normal' }}>
                {runwayDiffLabel}
              </span>
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}
