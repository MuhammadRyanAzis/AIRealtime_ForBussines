import React from 'react';
import { Sparkles, CheckCircle, AlertTriangle, XOctagon } from 'lucide-react';

export default function AIAdvisor({ stats, cashBalance, burnRate }) {
  const mrrStat = stats.find(s => s.name === 'mrr') || {};
  const cacStat = stats.find(s => s.name === 'cac') || {};
  const churnStat = stats.find(s => s.name === 'churn_rate') || {};

  const mrr = mrrStat.current_value || 0;
  const cac = cacStat.current_value || 0;
  const churnRate = churnStat.current_value || 0;

  // SaaS calculations
  const ARPU = 55;
  const ltv = churnRate > 0 ? Math.round(ARPU / (churnRate / 100)) : 0;
  const ltvToCacRatio = cac > 0 ? (ltv / cac).toFixed(2) : '0.00';
  const netCashFlow = mrr - burnRate;
  
  let runwayMonths = null;
  if (netCashFlow < 0) {
    runwayMonths = cashBalance / Math.abs(netCashFlow);
  }

  // Recommendation engine logic
  const recommendations = [];

  // 1. Runway Analysis
  if (runwayMonths !== null) {
    if (runwayMonths <= 3) {
      recommendations.push({
        type: 'critical',
        title: '⚠️ Runway Kritis (Sisa Uang Kas Sangat Tipis)',
        desc: `Uang kas Anda diproyeksikan habis dalam ${runwayMonths.toFixed(1)} bulan akibat defisit bulanan sebesar $${Math.abs(netCashFlow).toLocaleString()}. Segera lakukan langkah efisiensi darurat: kurangi biaya operasional tetap, nego ulang biaya server/sewa, atau tunda rekrutmen non-esensial.`
      });
    } else if (runwayMonths <= 6) {
      recommendations.push({
        type: 'warning',
        title: '⚠️ Runway Mengkhawatirkan (Sisa Kas < 6 Bulan)',
        desc: `Napas bisnis Anda saat ini adalah ${runwayMonths.toFixed(1)} bulan. Disarankan untuk mulai mencari pendanaan eksternal, meluncurkan paket tahunan berdiskon untuk menarik cash upfront, atau mengoptimalkan harga jual produk.`
      });
    }
  }

  // 2. Churn Analysis
  if (churnRate > 5.0) {
    recommendations.push({
      type: 'warning',
      title: '🛑 Churn Rate Terlalu Tinggi (>5%)',
      desc: `Persentase pembatalan pelanggan Anda mencapai ${churnRate.toFixed(2)}%. Ini pertanda kebocoran dalam retensi pelanggan. Jangan bakar uang untuk iklan (CAC) dulu; fokuslah pada wawancara pengguna, tingkatkan kualitas customer support, dan selesaikan bug produk yang membuat pelanggan pergi.`
    });
  }

  // 3. CAC Efficiency
  if (cac > 0) {
    const ratio = parseFloat(ltvToCacRatio);
    if (ratio < 1.5) {
      recommendations.push({
        type: 'critical',
        title: '💸 Akuisisi Pelanggan Tidak Menguntungkan (LTV:CAC < 1.5x)',
        desc: `Rasio LTV terhadap CAC Anda berada di level kritis (${ltvToCacRatio}x). Biaya iklan Anda hampir sama atau lebih besar dari nilai pelanggan jangka panjang. Anda harus menaikkan harga langganan (ARPU), membatasi target pasar iklan agar lebih relevan, atau mengoptimalkan landing page agar konversi meningkat.`
      });
    } else if (ratio < 3.0) {
      recommendations.push({
        type: 'info',
        title: '⚖️ Efisiensi Iklan Sedang (LTV:CAC 1.5x - 3x)',
        desc: `Bisnis Anda mulai stabil dengan rasio LTV:CAC ${ltvToCacRatio}x. Untuk mencapai skalabilitas maksimal, usahakan rasio ini berada di atas 3x dengan memperpanjang masa aktif langganan pelanggan (menurunkan churn).`
      });
    }
  }

  // 4. Positive health check
  if (recommendations.length === 0 && mrr > 0) {
    recommendations.push({
      type: 'success',
      title: '🚀 Kondisi Keuangan Prima (LTV:CAC > 3x & Runway Aman)',
      desc: 'Luar biasa! Rasio LTV:CAC bisnis Anda sangat sehat dan arus kas dalam posisi surplus (Kas Aman). Ini adalah waktu terbaik untuk menaikkan anggaran pemasaran digital Anda (scale-up CAC) guna mendominasi pasar dan merekrut talenta kunci.'
    });
  }

  return (
    <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(20, 25, 40, 0.65)' }}>
      <h2 style={{ color: '#00F5A0', fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Sparkles size={20} className="text-[#00F5A0]" />
        <span>Rekomendasi Strategis AI Finansial</span>
      </h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {recommendations.length === 0 ? (
          <div style={{ color: 'var(--color-text-muted)', fontSize: '13px', textAlign: 'center', padding: '20px 0' }}>
            Menunggu kalkulasi parameter keuangan lengkap...
          </div>
        ) : (
          recommendations.map((rec, i) => {
            let icon = <CheckCircle size={18} style={{ color: '#00F5A0', marginTop: '2px' }} />;
            let borderColor = 'rgba(0, 245, 160, 0.2)';
            let bgColor = 'rgba(0, 245, 160, 0.03)';
            
            if (rec.type === 'critical') {
              icon = <XOctagon size={18} style={{ color: '#FF4E50', marginTop: '2px' }} />;
              borderColor = 'rgba(255, 78, 80, 0.2)';
              bgColor = 'rgba(255, 78, 80, 0.03)';
            } else if (rec.type === 'warning') {
              icon = <AlertTriangle size={18} style={{ color: '#FFB347', marginTop: '2px' }} />;
              borderColor = 'rgba(255, 179, 71, 0.2)';
              bgColor = 'rgba(255, 179, 71, 0.03)';
            } else if (rec.type === 'info') {
              icon = <Sparkles size={18} style={{ color: '#00F2FE', marginTop: '2px' }} />;
              borderColor = 'rgba(0, 242, 254, 0.2)';
              bgColor = 'rgba(0, 242, 254, 0.03)';
            }

            return (
              <div 
                key={i} 
                style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  padding: '14px 16px', 
                  background: bgColor, 
                  border: `1px solid ${borderColor}`, 
                  borderRadius: '8px' 
                }}
              >
                <div>{icon}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <h4 style={{ color: '#fff', fontSize: '13.5px', fontWeight: '600' }}>{rec.title}</h4>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '12px', lineHeight: '1.5' }}>{rec.desc}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
