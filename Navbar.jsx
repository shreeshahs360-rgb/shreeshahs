import React, { useState, useEffect } from 'react';
import { LiveDot } from './UI';
import { useAuth } from '../store/AuthContext';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'users',     label: 'Users' },
  { id: 'anomalies', label: 'Anomalies' },
  { id: 'models',    label: 'Models' },
  { id: 'audit',     label: 'Audit Log' },
  { id: 'settings',  label: 'Settings' },
];

export default function Navbar({ page, setPage, connected, eventsPerSec = 0 }) {
  const { admin, logout } = useAuth();
  const [clock, setClock] = useState('');

  useEffect(() => {
    const t = setInterval(() => setClock(new Date().toTimeString().slice(0, 8)), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <nav style={{
      background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
      padding: '0 24px', height: 52, display: 'flex',
      alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100, gap: 16
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, letterSpacing: .5, flexShrink: 0 }}>
        <span style={{
          width: 8, height: 8, borderRadius: '50%', background: 'var(--red)',
          boxShadow: '0 0 10px var(--red)', animation: 'pulse 2s infinite', display: 'inline-block'
        }} />
        UBADS
        <span style={{ fontWeight: 400, color: 'var(--muted)', fontSize: 12, marginLeft: 4 }}>/ Anomaly Detection</span>
        <style>{`@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.6;transform:scale(.85)}}`}</style>
      </div>

      <div style={{ display: 'flex', gap: 2 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setPage(t.id)} style={{
            padding: '6px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600,
            cursor: 'pointer', border: 'none',
            background: page === t.id ? 'var(--bg4)' : 'transparent',
            color: page === t.id ? 'var(--cyan)' : 'var(--muted)',
            transition: '.15s'
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--muted)' }}>
        <LiveDot color={connected ? '#00e5a0' : '#ff4d6d'} />
        <span>{clock}</span>
        <span style={{ color: 'var(--faint)' }}>|</span>
        <span>{eventsPerSec} ev/s</span>
        <span style={{ color: 'var(--faint)' }}>|</span>
        <span style={{ color: 'var(--cyan)', cursor: 'pointer' }}>{admin?.username}</span>
        <button onClick={logout} style={{
          padding: '3px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600,
          border: '1px solid var(--border)', background: 'transparent', color: 'var(--muted)',
          cursor: 'pointer', fontFamily: 'var(--mono)'
        }}>logout</button>
      </div>
    </nav>
  );
}
