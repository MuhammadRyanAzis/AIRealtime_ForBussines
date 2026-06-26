import React, { useState } from 'react';
import useAuth from './hooks/useAuth';
import useDashboard from './hooks/useDashboard';
import AuthCard from './components/AuthCard';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatsGrid from './components/StatsGrid';
import FinancialMetricsGrid from './components/FinancialMetricsGrid';
import SalesChart from './components/SalesChart';
import FinancialCorrelationChart from './components/FinancialCorrelationChart';
import WebSocketStream from './components/WebSocketStream';
import FinancialInputForm from './components/FinancialInputForm';
import AIAdvisor from './components/AIAdvisor';
import ScenarioSimulator from './components/ScenarioSimulator';

export default function App() {
  const {
    token,
    user,
    isRegistering,
    setIsRegistering,
    authError,
    authForm,
    setAuthForm,
    logout,
    apiFetch,
    handleAuthSubmit,
    updateFinancialProfile
  } = useAuth();

  const {
    stats,
    wsLogs,
    wsStatus,
    fetchSummary,
    getChartData
  } = useDashboard(token, user, apiFetch);

  const [customData, setCustomData] = useState(() => {
    const saved = localStorage.getItem('custom_financial_data');
    return saved ? JSON.parse(saved) : {
      enabled: false,
      mrr: '',
      cac: '',
      churn_rate: '',
      cash_balance: '',
      burn_rate: ''
    };
  });

  // Sync settings from backend DB when user info is fetched
  React.useEffect(() => {
    if (user) {
      // Prioritize database settings if they exist
      const hasDBSettings = user.mrr_base !== null || user.cac_base !== null;
      if (hasDBSettings) {
        setCustomData({
          enabled: user.custom_enabled || false,
          mrr: user.mrr_base !== null ? user.mrr_base : '',
          cac: user.cac_base !== null ? user.cac_base : '',
          churn_rate: user.churn_base !== null ? user.churn_base : '',
          cash_balance: user.cash_base !== null ? user.cash_base : '',
          burn_rate: user.burn_base !== null ? user.burn_base : ''
        });
      }
    }
  }, [user]);

  const handleSaveCustomData = async (data) => {
    setCustomData(data);
    localStorage.setItem('custom_financial_data', JSON.stringify(data));
    try {
      await updateFinancialProfile(data);
    } catch (err) {
      console.error("Could not sync financial settings to database:", err);
    }
  };

  // Calculate offsets if custom data is enabled
  const mrrOffset = customData.enabled ? (customData.mrr - 15000) : 0;
  const cacOffset = customData.enabled ? (customData.cac - 110) : 0;
  const churnOffset = customData.enabled ? (customData.churn_rate - 3.0) : 0;

  // Map and adjust metrics stats
  const adjustedStats = stats.map(stat => {
    let offset = 0;
    if (stat.name === 'mrr') offset = mrrOffset;
    else if (stat.name === 'cac') offset = cacOffset;
    else if (stat.name === 'churn_rate') offset = churnOffset;

    return {
      ...stat,
      current_value: Math.max(0, stat.current_value + offset),
      mean_value: Math.max(0, stat.mean_value + offset),
      min_value: Math.max(0, stat.min_value + offset),
      max_value: Math.max(0, stat.max_value + offset),
      prediction_next: stat.prediction_next !== null ? Math.max(0, stat.prediction_next + offset) : null
    };
  });

  // Adjust chart data based on selected custom offsets
  const getAdjustedChartData = (metricName) => {
    const rawData = getChartData(metricName);
    let offset = 0;
    if (metricName === 'mrr') offset = mrrOffset;
    else if (metricName === 'cac') offset = cacOffset;
    else if (metricName === 'churn_rate') offset = churnOffset;

    if (offset === 0) return rawData;

    return rawData.map(item => ({
      ...item,
      actual: item.actual !== null ? Math.max(0, item.actual + offset) : null,
      predicted: item.predicted !== null ? Math.max(0, item.predicted + offset) : null
    }));
  };

  // Adjust websocket logs for consistent UI values
  const adjustedWsLogs = wsLogs.map(log => {
    if (!customData.enabled) return log;
    
    // Example: "Sinyal Waktu-Nyata: Pendapatan Bulanan (MRR) = $15,708, Biaya Iklan (CAC) = $124, Churn = 3.20%"
    // Let's replace the values in message to reflect adjusted stats
    let adjustedMsg = log.message;
    
    const mrrStat = adjustedStats.find(s => s.name === 'mrr') || {};
    const cacStat = adjustedStats.find(s => s.name === 'cac') || {};
    const churnStat = adjustedStats.find(s => s.name === 'churn_rate') || {};

    const mrrVal = mrrStat.current_value || 0;
    const cacVal = cacStat.current_value || 0;
    const churnVal = churnStat.current_value || 0;

    // Build matching adjusted message
    if (log.message.includes('Sinyal Waktu-Nyata')) {
      adjustedMsg = `Sinyal Waktu-Nyata (Telah Dikalibrasi): Pendapatan Bulanan (MRR) = $${mrrVal.toLocaleString()}, Biaya Iklan (CAC) = $${cacVal.toLocaleString()}, Churn = ${churnVal.toFixed(2)}%`;
    }
    
    return {
      ...log,
      message: adjustedMsg
    };
  });


  if (!token || !user) {
    return (
      <AuthCard
        isRegistering={isRegistering}
        setIsRegistering={setIsRegistering}
        authError={authError}
        authForm={authForm}
        setAuthForm={setAuthForm}
        handleAuthSubmit={handleAuthSubmit}
      />
    );
  }

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar user={user} wsStatus={wsStatus} />

      {/* Main Dashboard Space */}
      <main className="main-content">
        <Header fetchSummary={fetchSummary} logout={logout} />

        {/* Info & Input Panel */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '24px' }}>
          {/* Intro Card for Laypersons */}
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(20, 25, 40, 0.6)' }}>
            <h2 style={{ color: '#00F5A0', fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>💡 Penjelasan Sistem: Darimana Data Ini Berasal?</h2>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '13px', lineHeight: '1.7', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p>
                Selamat datang! Anda mungkin bertanya-tanya: <strong>"Saya belum memasukkan data keuangan apapun, mengapa sistem ini sudah berjalan dan menampilkan angka-angka?"</strong>
              </p>
              <div style={{ padding: '10px 14px', background: 'rgba(0, 245, 160, 0.05)', borderLeft: '3px solid #00F5A0', borderRadius: '4px' }}>
                <h3 style={{ color: '#fff', fontSize: '13px', marginBottom: '4px' }}>1. Data Simulasi (Demo)</h3>
                <p style={{ fontSize: '12px' }}>
                  Saat ini, website menggunakan <strong>Data Simulasi Waktu Nyata</strong> agar Anda dapat melihat langsung kinerja sistem ketika dihubungkan ke database Anda (transaksi, kas, operasional).
                </p>
              </div>
              <div style={{ padding: '10px 14px', background: 'rgba(157, 78, 221, 0.05)', borderLeft: '3px solid #9d4edd', borderRadius: '4px' }}>
                <h3 style={{ color: '#fff', fontSize: '13px', marginBottom: '4px' }}>2. Sumber & Dasar Perkiraan AI</h3>
                <p style={{ fontSize: '12px' }}>
                  Prediksi kondisi kas dihasilkan oleh <strong>Model Machine Learning</strong> yang melacak perbandingan pengeluaran (Burn Rate) dan pertumbuhan pendapatan (MRR). Jika pengeluaran melonjak secara tidak wajar sedangkan MRR stagnan, AI mendeteksi risiko penurunan kesehatan finansial.
                </p>
              </div>
            </div>
          </div>

          {/* Form Input Custom Data */}
          <FinancialInputForm customData={customData} onSave={handleSaveCustomData} />
        </section>

        {/* Core Stats, Derived Metrics, and Charts rendered conditionally */}
        {customData.enabled ? (
          <>
            {/* Core Stats Grid */}
            <StatsGrid stats={adjustedStats} />

            {/* Derived Financial Indicators */}
            <FinancialMetricsGrid 
              stats={adjustedStats} 
              customCashBalance={customData.cash_balance}
              customBurnRate={customData.burn_rate}
            />

            {/* AI Advisor & Scenario Simulator Panel */}
            <section className="charts-grid" style={{ marginTop: '24px' }}>
              <AIAdvisor 
                stats={adjustedStats} 
                cashBalance={customData.cash_balance} 
                burnRate={customData.burn_rate} 
              />
              <ScenarioSimulator 
                stats={adjustedStats} 
                cashBalance={customData.cash_balance} 
                burnRate={customData.burn_rate} 
              />
            </section>

            {/* Charts and Log terminal */}
            <section className="charts-grid" style={{ marginTop: '24px' }}>
              <SalesChart chartData={getAdjustedChartData('mrr')} />
              <WebSocketStream wsLogs={adjustedWsLogs} />
            </section>

            {/* Secondary Correlation Chart */}
            <section className="charts-grid" style={{ gridTemplateColumns: '1fr' }}>
              <FinancialCorrelationChart 
                cacData={getAdjustedChartData('cac')} 
                churnData={getAdjustedChartData('churn_rate')} 
              />
            </section>
          </>
        ) : (
          <div className="glass-panel" style={{ padding: '40px 24px', textAlign: 'center', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.15)', background: 'rgba(20, 25, 40, 0.4)', marginTop: '12px' }}>
            <h3 style={{ color: '#00F2FE', fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>👋 Selamat Datang! Dashboard Siap Digunakan</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', maxWidth: '600px', margin: '0 auto 20px auto', lineHeight: '1.6' }}>
              Silakan isi formulir <strong>Kustomisasi Data Finansial Bisnis</strong> di atas dengan data riil bisnis Anda (MRR, CAC, Churn, Uang Kas, dan Burn Rate). 
              Pastikan Anda mengaktifkan opsi <strong>"Gunakan Data Kustom Saya"</strong> lalu tekan tombol <strong>"Terapkan & Simpan Data"</strong> untuk mulai melihat monitoring real-time dan analisis AI secara instan.
            </p>
          </div>
        )}

        {/* Global style injections for clean PDF print reports */}
        <style dangerouslySetInnerHTML={{__html: `
          @media print {
            body {
              background: #FFF !important;
              color: #000 !important;
            }
            .sidebar, 
            button, 
            form, 
            .btn-secondary, 
            .glass-panel:has(form), 
            section:has(form) {
              display: none !important;
            }
            .main-content {
              padding: 0 !important;
              background: none !important;
            }
            .glass-panel {
              background: none !important;
              border: 1px solid rgba(0,0,0,0.15) !important;
              box-shadow: none !important;
              color: #000 !important;
            }
            h1, h2, h3, h4, span, p, label {
              color: #000 !important;
            }
            .chart-card, .ticker-card {
              border: 1px solid rgba(0,0,0,0.15) !important;
              background: none !important;
            }
          }
        `}} />
      </main>
    </div>
  );
}
