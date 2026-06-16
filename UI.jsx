import React from 'react';

// ── Severity badge ────────────────────────────────────────────────────────────
export function SeverityBadge({ severity }) {
  const map = {
    critical: { bg: 'rgba(255,77,109,.25)', color: '#ff4d6d' },
    high:     { bg: 'rgba(255,179,71,.2)',  color: '#ffb347' },
    medium:   { bg: 'rgba(77,159,255,.2)',  color: '#4d9fff' },
    low:      { bg: 'rgba(0,229,160,.12)',  color: '#00e5a0' },
  };
  const s = map[severity] || map.low;
  return (
    <span style={{
      background: s.bg, color: s.color,
      fontSize: 10, fontWeight: 700, padding: '2px 8px',
      borderRadius: 4, fontFamily: 'var(--mono)', whiteSpace: 'nowrap'
    }}>{(severity||'').toUpperCase()}</span>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    open:          { bg: 'rgba(255,77,109,.15)',  color: '#ff4d6d' },
    investigating: { bg: 'rgba(255,179,71,.15)',  color: '#ffb347' },
    resolved:      { bg: 'rgba(0,229,160,.12)',   color: '#00e5a0' },
    false_positive:{ bg: 'rgba(77,159,255,.15)',  color: '#4d9fff' },
    blocked:       { bg: 'rgba(255,77,109,.2)',   color: '#ff4d6d' },
    flagged:       { bg: 'rgba(255,179,71,.2)',   color: '#ffb347' },
    warning:       { bg: 'rgba(255,179,71,.15)',  color: '#ffb347' },
    normal:        { bg: 'rgba(0,229,160,.1)',    color: '#00e5a0' },
  };
  const s = map[status] || { bg: 'rgba(120,120,120,.15)', color: '#7a8099' };
  return (
    <span style={{
      background: s.bg, color: s.color,
      fontSize: 10, fontWeight: 700, padding: '2px 8px',
      borderRadius: 4, fontFamily: 'var(--mono)', whiteSpace: 'nowrap'
    }}>{(status||'').replace('_',' ').toUpperCase()}</span>
  );
}

// ── Risk score bar ────────────────────────────────────────────────────────────
export function RiskBar({ score }) {
  const color = score >= 80 ? 'var(--red)' : score >= 50 ? 'var(--amber)' : 'var(--green)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 60, height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
      <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color }}>{score}</span>
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style = {}, className = '' }) {
  return (
    <div className={className} style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '16px', ...style
    }}>
      {children}
    </div>
  );
}

// ── Section heading ───────────────────────────────────────────────────────────
export function SectionHead({ children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      fontSize: 13, fontWeight: 700, marginBottom: 12
    }}>
      <span style={{ width: 3, height: 14, borderRadius: 2, background: 'var(--cyan)', display: 'inline-block' }} />
      {children}
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, trend, color = 'var(--cyan)' }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderLeft: `2px solid ${color}`, borderRadius: 12, padding: '14px 16px'
    }}>
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.6px', fontWeight: 600, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'var(--mono)', color }}>{value}</div>
      {trend && <div style={{ fontSize: 11, marginTop: 4, color: 'var(--muted)' }}>{trend}</div>}
    </div>
  );
}

// ── Metric row ────────────────────────────────────────────────────────────────
export function MetricRow({ label, pct, color = 'var(--cyan)', valueLabel }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ fontSize: 12, color: 'var(--muted)', width: 130, flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1, height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: color, borderRadius: 2, transition: 'width .6s' }} />
      </div>
      <span style={{ fontSize: 12, fontFamily: 'var(--mono)', color, width: 40, textAlign: 'right' }}>{valueLabel || `${pct}%`}</span>
    </div>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'ghost', color, style = {}, disabled }) {
  const base = {
    padding: '5px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600,
    border: '1px solid var(--border)', background: 'transparent', color: 'var(--muted)',
    transition: '.15s', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .5 : 1, ...style
  };
  if (variant === 'danger') { base.background = 'rgba(255,77,109,.12)'; base.color = '#ff4d6d'; base.border = '1px solid rgba(255,77,109,.3)'; }
  if (variant === 'primary') { base.background = 'rgba(0,212,255,.12)'; base.color = '#00d4ff'; base.border = '1px solid rgba(0,212,255,.3)'; }
  if (color) base.color = color;
  return <button style={base} onClick={onClick} disabled={disabled}>{children}</button>;
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ name = '', size = 32 }) {
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      background: 'var(--bg4)', color: 'var(--cyan)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.35, fontWeight: 700, fontFamily: 'var(--mono)', flexShrink: 0
    }}>{initials}</div>
  );
}

// ── Toggle switch ─────────────────────────────────────────────────────────────
export function Toggle({ on, onChange }) {
  return (
    <div
      onClick={() => onChange(!on)}
      style={{
        width: 36, height: 20, background: on ? 'var(--cyan)' : 'var(--faint)',
        borderRadius: 10, cursor: 'pointer', position: 'relative', transition: '.2s', flexShrink: 0
      }}
    >
      <div style={{
        width: 14, height: 14, background: '#fff', borderRadius: '50%',
        position: 'absolute', top: 3, left: on ? 19 : 3, transition: '.2s'
      }} />
    </div>
  );
}

// ── Search input ──────────────────────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = 'Search…' }) {
  return (
    <input
      value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8,
        padding: '7px 12px', fontSize: 13, color: 'var(--text)', outline: 'none', width: 200
      }}
    />
  );
}

// ── Live dot ──────────────────────────────────────────────────────────────────
export function LiveDot({ color = '#00e5a0' }) {
  return (
    <span style={{
      width: 7, height: 7, borderRadius: '50%', background: color,
      display: 'inline-block', animation: 'pulse 1.5s infinite',
    }} />
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 40 }}>
      <div style={{
        width: 28, height: 28, border: '2px solid var(--border)',
        borderTop: '2px solid var(--cyan)', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}`}</style>
    </div>
  );
}

// ── Relative time ─────────────────────────────────────────────────────────────
export function relTime(ts) {
  const diff = (Date.now() - new Date(ts)) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export function fmtTime(ts) {
  return new Date(ts).toTimeString().slice(0, 8);
}
