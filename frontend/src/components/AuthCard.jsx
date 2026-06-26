import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function AuthCard({
  isRegistering,
  setIsRegistering,
  authError,
  authForm,
  setAuthForm,
  handleAuthSubmit
}) {
  return (
    <div className="auth-container">
      <div className="auth-card glass-panel">
        <div className="auth-header">
          <h1 className="auth-title">Pemantau Keuangan Bisnis</h1>
          <p className="auth-subtitle" style={{ fontSize: '13px', marginTop: '6px' }}>
            {isRegistering 
              ? "Buat akun baru untuk mulai memantau keuangan secara langsung" 
              : "Silakan masuk untuk mengakses panel analisis keuangan"}
          </p>
        </div>
        
        {authError && (
          <div style={{ display: 'flex', gap: '8px', padding: '12px', background: 'rgba(255, 78, 80, 0.1)', border: '1px solid var(--color-danger)', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', color: 'var(--color-danger)' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{authError === "Invalid credentials" ? "Email atau kata sandi salah. Silakan coba lagi." : authError}</span>
          </div>
        )}

        <form onSubmit={handleAuthSubmit}>
          {isRegistering && (
            <div className="form-group">
              <label className="form-label">Nama Lengkap</label>
              <input 
                type="text" 
                className="form-input" 
                required
                placeholder="Contoh: Budi Santoso"
                value={authForm.fullName}
                onChange={(e) => setAuthForm(prev => ({ ...prev, fullName: e.target.value }))}
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Alamat Email</label>
            <input 
              type="email" 
              className="form-input" 
              required
              placeholder="nama@perusahaan.com"
              value={authForm.email}
              onChange={(e) => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Kata Sandi</label>
            <input 
              type="password" 
              className="form-input" 
              required
              placeholder="••••••••"
              value={authForm.password}
              onChange={(e) => setAuthForm(prev => ({ ...prev, password: e.target.value }))}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
            {isRegistering ? "Daftar Akun Baru" : "Masuk ke Dashboard"}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          {isRegistering ? (
            <span>Sudah memiliki akun? <button className="btn-secondary" style={{ padding: '0', border: 'none', background: 'transparent', color: 'var(--color-primary)', textDecoration: 'underline', cursor: 'pointer', fontSize: '13px' }} onClick={() => setIsRegistering(false)}>Masuk di sini</button></span>
          ) : (
            <span>Belum memiliki akun? <button className="btn-secondary" style={{ padding: '0', border: 'none', background: 'transparent', color: 'var(--color-primary)', textDecoration: 'underline', cursor: 'pointer', fontSize: '13px' }} onClick={() => setIsRegistering(true)}>Daftar sekarang</button></span>
          )}
        </div>
        
        <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-glass)', borderRadius: '8px', fontSize: '12px' }}>
          <span style={{ fontWeight: '600', color: 'var(--color-primary)' }}>💡 Akun Uji Coba (Demo):</span>
          <div style={{ marginTop: '6px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
            Email: <span style={{ color: '#fff' }}>test@example.com</span><br/>
            Sandi: <span style={{ color: '#fff' }}>password123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
