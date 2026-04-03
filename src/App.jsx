import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Insights from './pages/Insights';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import { Ic } from './components/Icons';

const COLORS = { accent: '#6366f1' };

const NAV = [
  { to: '/', label: 'Home', icon: Ic.Dashboard },
  { to: '/transactions', label: 'Txns', icon: Ic.List },
  { to: '/insights', label: 'Insights', icon: Ic.Insight },
  { to: '/settings', label: 'Settings', icon: Ic.Settings },
];

function BottomNav() {
  const { state } = useApp();
  const { darkMode: dark } = state;
  const bg = dark ? '#13151f' : '#fff';
  const borderC = dark ? '#1e2236' : '#e2e8f0';
  const tc = dark ? '#64748b' : '#94a3b8';

  return (
    <nav
      className="bottom-nav"
      style={{ background: bg, borderTopColor: borderC }}
    >
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          style={({ isActive }) => ({
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', gap: 3, textDecoration: 'none',
            color: isActive ? COLORS.accent : tc,
            fontSize: 10, fontWeight: isActive ? 700 : 500,
            fontFamily: "'Syne', sans-serif",
          })}
        >
          <Icon />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function Layout() {
  const { state } = useApp();
  const { darkMode: dark } = state;
  const [mobileOpen, setMobileOpen] = useState(false);
  const bg = dark ? '#0d0f1a' : '#f0f4f8';

  return (
    <div className="app-shell" style={{ background: bg }}>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="main-area" style={{ background: bg }}>
        <Header onMenuClick={() => setMobileOpen(s => !s)} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AppProvider>
  );
}
