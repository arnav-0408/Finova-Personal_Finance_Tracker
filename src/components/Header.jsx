import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Ic } from './Icons';

const COLORS = { accent: '#6366f1', sky: '#0ea5e9' };

const PAGE_TITLES = {
  '/': 'Overview',
  '/transactions': 'Transactions',
  '/insights': 'Insights',
  '/settings': 'Settings',
};

const PAGE_SUBTITLES = {
  '/transactions': 'All income & expenses',
  '/insights': 'Analytics & patterns',
  '/settings': 'Preferences & account',
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Header({ onMenuClick }) {
  const { state } = useApp();
  const { darkMode: dark, role, settings } = state;
  const location = useLocation();

  const isHome = location.pathname === '/';
  const title = PAGE_TITLES[location.pathname] || 'Finova';
  const subtitle = PAGE_SUBTITLES[location.pathname] || '';
  const borderC = dark ? '#1e2236' : '#e2e8f0';
  const tc = dark ? '#64748b' : '#94a3b8';
  const textC = dark ? '#e2e8f0' : '#1e293b';
  const roleColor = role === 'admin' ? COLORS.accent : COLORS.sky;
  const name = settings?.name || 'there';

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: dark ? 'rgba(13,15,26,.92)' : 'rgba(240,244,248,.92)',
      backdropFilter: 'blur(14px)',
      borderBottom: `1px solid ${borderC}`,
      padding: '12px 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Hamburger — only visible on mobile via CSS */}
        <button
          onClick={onMenuClick}
          className="show-mobile"
          style={{
            display: 'none', /* overridden to flex by .show-mobile on mobile */
            background: 'none', border: 'none', cursor: 'pointer',
            color: tc, padding: 4, alignItems: 'center', flexShrink: 0,
          }}
        >
          <Ic.Menu />
        </button>

        <div>
          {isHome ? (
            <>
              <div style={{ fontSize: 16, fontWeight: 800, color: textC, letterSpacing: '-0.3px', fontFamily: "'Syne', sans-serif", whiteSpace: 'nowrap' }}>
                {getGreeting()}, {name} 👋
              </div>
              <div style={{ fontSize: 10, color: tc }}>
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 16, fontWeight: 800, color: textC, letterSpacing: '-0.3px', fontFamily: "'Syne', sans-serif" }}>{title}</div>
              {subtitle && <div style={{ fontSize: 10, color: tc }}>{subtitle}</div>}
            </>
          )}
        </div>
      </div>

      <span style={{
        padding: '4px 12px', borderRadius: 20, flexShrink: 0,
        background: `${roleColor}20`, color: roleColor,
        fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '0.08em', fontFamily: "'Syne', sans-serif",
      }}>
        {role === 'admin' ? '👑 Admin' : '👁 Viewer'}
      </span>
    </header>
  );
}
