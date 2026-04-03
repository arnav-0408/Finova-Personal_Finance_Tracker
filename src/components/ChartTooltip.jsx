import { fmt } from '../utils/helpers';

export default function ChartTooltip({ active, payload, label, dark }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: dark ? '#1e2030' : '#fff',
      border: `1px solid ${dark ? '#2d3148' : '#e5e7eb'}`,
      borderRadius: 10,
      padding: '10px 14px',
      fontSize: 12,
      color: dark ? '#e2e8f0' : '#1e293b',
      boxShadow: '0 8px 32px rgba(0,0,0,.25)',
    }}>
      <div style={{ fontWeight: 700, marginBottom: 5, opacity: 0.65, fontSize: 11 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: p.color || p.fill, display: 'inline-block' }} />
          <span style={{ opacity: 0.8 }}>{p.name}:</span>
          <span style={{ fontWeight: 700 }}>
            {typeof p.value === 'number' && p.value > 100 ? fmt(p.value) : `${p.value}%`}
          </span>
        </div>
      ))}
    </div>
  );
}
