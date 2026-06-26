import React, { useState } from 'react';
import { DollarSign, Percent, Zap, TrendingDown, Target, Save, RefreshCw } from 'lucide-react';

export default function FinancialInputForm({ customData, onSave }) {
  const [mrr, setMrr] = useState(customData.mrr);
  const [cac, setCac] = useState(customData.cac);
  const [churnRate, setChurnRate] = useState(customData.churn_rate);
  const [cashBalance, setCashBalance] = useState(customData.cash_balance);
  const [burnRate, setBurnRate] = useState(customData.burn_rate);
  const [enabled, setEnabled] = useState(customData.enabled);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      enabled,
      mrr: parseFloat(mrr) || 0,
      cac: parseFloat(cac) || 0,
      churn_rate: parseFloat(churnRate) || 0,
      cash_balance: parseFloat(cashBalance) || 0,
      burn_rate: parseFloat(burnRate) || 0
    });
  };

  const handleReset = () => {
    setMrr(15000);
    setCac(110);
    setChurnRate(3.0);
    setCashBalance(180000);
    setBurnRate(12500);
    setEnabled(false);
    onSave({
      enabled: false,
      mrr: 15000,
      cac: 110,
      churn_rate: 3.0,
      cash_balance: 180000,
      burn_rate: 12500
    });
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(20, 25, 40, 0.65)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ color: '#00F2FE', fontSize: '18px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ✍️ Kustomisasi Data Finansial Bisnis
        </h2>
        <button 
          onClick={handleReset}
          type="button"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--color-text-muted)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            transition: 'color 0.2s'
          }}
          className="hover:text-white"
          title="Reset ke Default Simulasi"
        >
          <RefreshCw size={14} /> Reset
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Toggle Switch */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: '12px', 
          background: enabled ? 'rgba(0, 242, 254, 0.05)' : 'rgba(255,255,255,0.02)', 
          border: '1px solid', 
          borderColor: enabled ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255,255,255,0.05)', 
          borderRadius: '8px',
          transition: 'all 0.3s'
        }}>
          <div>
            <p style={{ color: 'white', fontSize: '14px', fontWeight: '600' }}>Gunakan Data Kustom Saya</p>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '11px', marginTop: '2px' }}>
              Jika diaktifkan, simulasi dashboard akan berputar di sekitar data Anda.
            </p>
          </div>
          <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={enabled} 
              onChange={(e) => setEnabled(e.target.checked)} 
              style={{ opacity: 0, width: 0, height: 0 }} 
            />
            <span style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: enabled ? '#00F2FE' : '#374151',
              borderRadius: '24px',
              transition: '0.3s'
            }}>
              <span style={{
                position: 'absolute',
                content: '""',
                height: '18px', width: '18px',
                left: enabled ? '26px' : '4px',
                bottom: '3px',
                backgroundColor: 'white',
                borderRadius: '50%',
                transition: '0.3s',
                boxShadow: enabled ? '0 0 8px #00F2FE' : 'none'
              }} />
            </span>
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {/* MRR Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '500' }}>
              Pendapatan Bulanan (MRR)
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                <DollarSign size={14} />
              </span>
              <input 
                type="number"
                value={mrr}
                onChange={(e) => setMrr(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 32px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px'
                }}
                required
                min="0"
              />
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '10.5px', marginTop: '2px', lineHeight: '1.3' }}>
              * Pemasukan rutin dari biaya langganan pelanggan Anda per bulan.
            </p>
          </div>

          {/* CAC Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '500' }}>
              Biaya Iklan (CAC)
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                <DollarSign size={14} />
              </span>
              <input 
                type="number"
                value={cac}
                onChange={(e) => setCac(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 32px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px'
                }}
                required
                min="0"
              />
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '10.5px', marginTop: '2px', lineHeight: '1.3' }}>
              * Total pengeluaran pemasaran/iklan rata-rata untuk menggaet satu pelanggan baru.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: '12px' }}>
          {/* Churn Rate Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '500' }}>
              Tingkat Churn (%)
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                <Percent size={12} />
              </span>
              <input 
                type="number"
                step="0.01"
                value={churnRate}
                onChange={(e) => setChurnRate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 24px 10px 12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px'
                }}
                required
                min="0"
                max="100"
              />
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '10.5px', marginTop: '2px', lineHeight: '1.3' }}>
              * Rasio pelanggan yang membatalkan layanan Anda tiap bulannya.
            </p>
          </div>

          {/* Cash Balance Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '500' }}>
              Uang Kas
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                <DollarSign size={14} />
              </span>
              <input 
                type="number"
                value={cashBalance}
                onChange={(e) => setCashBalance(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 32px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px'
                }}
                required
                min="0"
              />
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '10.5px', marginTop: '2px', lineHeight: '1.3' }}>
              * Total dana tunai / kas bersih yang dimiliki bisnis Anda saat ini.
            </p>
          </div>

          {/* Burn Rate Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '500' }}>
              Burn Rate (Bulanan)
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                <DollarSign size={14} />
              </span>
              <input 
                type="number"
                value={burnRate}
                onChange={(e) => setBurnRate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 32px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px'
                }}
                required
                min="0"
              />
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '10.5px', marginTop: '2px', lineHeight: '1.3' }}>
              * Biaya operasional rutin bulanan yang dibakar/habis (gaji, server, sewa dll).
            </p>
          </div>
        </div>

        <button 
          type="submit"
          className="btn-primary"
          style={{
            marginTop: '8px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #00F2FE, #4FACFE)',
            border: 'none',
            borderRadius: '8px',
            padding: '12px',
            color: '#0B0F19',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          <Save size={16} /> Terapkan & Simpan Data
        </button>
      </form>
    </div>
  );
}
