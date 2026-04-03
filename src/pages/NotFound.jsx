import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function NotFound() {
  const { state } = useApp();
  const { darkMode: dark } = state;
  const tc = dark ? '#64748b' : '#94a3b8';
  const textC = dark ? '#e2e8f0' : '#1e293b';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '24px 16px' }}>
      <div style={{ fontSize: 72, marginBottom: 16 }}>🧭</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: textC, fontFamily: "'Syne', sans-serif", marginBottom: 8 }}>404 — Page Not Found</div>
      <div style={{ fontSize: 14, color: tc, marginBottom: 28, maxWidth: 320, lineHeight: 1.6 }}>
        The page you're looking for doesn't exist or has been moved.
      </div>
      <Link
        to="/"
        style={{ padding: '12px 28px', borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontWeight: 700, fontSize: 14, fontFamily: "'Syne', sans-serif" }}
      >
        ← Back to Dashboard
      </Link>
    </div>
  );
}
