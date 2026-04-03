import { Ic } from './Icons';

export default function SummaryCard({ label, value, change, icon, accentColor, dark }) {
  const isPos = change === undefined || change >= 0;
  return (
    <div style={{
      background: dark ? 'linear-gradient(145deg,#1a1d2e,#1e2338)' : '#fff',
      border: `1px solid ${dark ? '#2d3148' : '#e5e7eb'}`,
      borderRadius: 16,
      padding: '16px',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: dark ? '0 4px 20px rgba(0,0,0,.25)' : '0 4px 20px rgba(0,0,0,.06)',
      minWidth: 0,
    }}>
      <div style={{ position: 'absolute', top: -16, right: -16, width: 70, height: 70, borderRadius: '50%', background: accentColor, opacity: 0.15 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: dark ? '#64748b' : '#94a3b8', fontFamily: "'Syne', sans-serif", lineHeight: 1.3 }}>{label}</span>
        <span style={{ fontSize: 20, flexShrink: 0 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: dark ? '#e2e8f0' : '#1e293b', fontFamily: "'DM Mono', monospace", letterSpacing: '-0.5px', lineHeight: 1.1, wordBreak: 'break-all' }}>{value}</div>
      {change !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 8, fontSize: 11, color: isPos ? '#10b981' : '#f43f5e', fontWeight: 600 }}>
          {isPos ? <Ic.Up /> : <Ic.Down />}
          <span>{Math.abs(change).toFixed(1)}% vs last month</span>
        </div>
      )}
    </div>
  );
}
