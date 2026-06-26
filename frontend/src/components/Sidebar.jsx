import React from 'react';
import { Activity } from 'lucide-react';

export default function Sidebar({ user, wsStatus }) {
  const userInitial = user?.full_name ? user.full_name[0].toUpperCase() : 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-dot"></div>
        <span>PEMANTAU KEUANGAN</span>
      </div>

      <div className="user-profile">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#0B0F19', fontWeight: '700' }}>
            {userInitial}
          </div>
          <div>
            <p className="user-name">{user?.full_name || "Akun Pengguna"}</p>
            <p className="user-email">{user?.email}</p>
          </div>
        </div>
      </div>

      <ul className="nav-menu">
        <a href="#" className="nav-item active">
          <Activity size={18} />
          <span>Pantau Keuangan</span>
        </a>
      </ul>

      <div className="connection-status">
        <div className={`status-dot ${wsStatus === 'online' ? 'online' : 'offline'}`}></div>
        <span>
          {wsStatus === 'online' && "Status: Terhubung Langsung"}
          {wsStatus === 'connecting' && "Status: Menghubungkan..."}
          {wsStatus === 'offline' && "Status: Koneksi Terputus"}
        </span>
      </div>
    </aside>
  );
}
