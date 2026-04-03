import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Ic } from './Icons';

const COLORS = { accent: '#6366f1', sky: '#0ea5e9' };

const NAV = [
  { to: '/', label: 'Dashboard', icon: <Ic.Dashboard /> },
  { to: '/transactions', label: 'Transactions', icon: <Ic.List /> },
  { to: '/insights', label: 'Insights', icon: <Ic.Insight /> },
  { to: '/settings', label: 'Settings', icon: <Ic.Settings /> },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { state, dispatch } = useApp();
  const { darkMode: dark, role } = state;

  const sideBg = dark ? '#13151f' : '#fff';
  const borderC = dark ? '#1e2236' : '#e2e8f0';
  const tc = dark ? '#64748b' : '#94a3b8';
  const textC = dark ? '#e2e8f0' : '#1e293b';
  const roleColor = role === 'admin' ? COLORS.accent : COLORS.sky;

  return (
    <>
      {/* Dimmed overlay on mobile when sidebar is open */}
      {mobileOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,.55)',
            zIndex: 199,
          }}
        />
      )}

      <aside
        className={`sidebar${mobileOpen ? ' open' : ''}`}
        style={{
          background: sideBg,
          borderRight: `1px solid ${borderC}`,
        }}
      >
        {/* Logo */}
        <div style={{ padding: '20px 16px 0', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>💎</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: textC, letterSpacing: '-0.3px', fontFamily: "'Syne', sans-serif" }}>Finova</div>
              <div style={{ fontSize: 9, color: tc, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Finance Tracker</div>
            </div>
          </div>
        </div>

        {/* Role Switcher */}
        <div style={{ margin: '14px 12px 8px', padding: '10px 12px', borderRadius: 12, background: dark ? '#1a1d2e' : '#f8fafc', border: `1px solid ${borderC}` }}>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', color: tc, textTransform: 'uppercase', marginBottom: 5, fontFamily: "'Syne', sans-serif" }}>Role</div>
          <select
            value={role}
            onChange={e => dispatch({ type: 'SET_ROLE', payload: e.target.value })}
            style={{ width: '100%', background: 'none', border: 'none', color: roleColor, fontWeight: 700, fontSize: 12, cursor: 'pointer', outline: 'none' }}
          >
            <option value="admin">👑 Admin</option>
            <option value="viewer">👁 Viewer</option>
          </select>
          <div style={{ fontSize: 10, color: tc, marginTop: 4 }}>
            {role === 'admin' ? 'Full access — can add & edit' : 'Read-only mode'}
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '4px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              onClick={onClose}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 9,
                padding: '9px 11px', borderRadius: 10,
                textDecoration: 'none', cursor: 'pointer',
                background: isActive ? `${COLORS.accent}18` : 'none',
                color: isActive ? COLORS.accent : tc,
                fontWeight: isActive ? 700 : 500, fontSize: 12,
                borderLeft: isActive ? `2px solid ${COLORS.accent}` : '2px solid transparent',
                transition: 'all 0.15s',
              })}
            >
              {n.icon} {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Dark mode toggle */}
        <div style={{ padding: '0 12px' }}>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_DARK' })}
            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 11px', borderRadius: 10, border: `1px solid ${borderC}`, background: 'none', cursor: 'pointer', color: tc, fontSize: 12, fontWeight: 500 }}
          >
            {dark ? <Ic.Sun /> : <Ic.Moon />} {dark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>
    </>
  );
}
