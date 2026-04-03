import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Ic } from '../components/Icons';

export default function Settings() {
  const { state, dispatch } = useApp();
  const { darkMode: dark, role, settings } = state;
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);

  function handleSave() {
    dispatch({ type: 'UPDATE_SETTINGS', payload: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const tc = dark ? '#64748b' : '#94a3b8';
  const textC = dark ? '#e2e8f0' : '#1e293b';
  const borderC = dark ? '#2d3148' : '#e2e8f0';
  const cardBg = dark ? '#1a1d2e' : '#fff';

  const card = {
    background: cardBg, borderRadius: 16,
    padding: '20px', border: `1px solid ${borderC}`,
    boxShadow: dark ? '0 4px 20px rgba(0,0,0,.2)' : '0 4px 20px rgba(0,0,0,.05)',
    marginBottom: 14,
  };
  const inputStyle = {
    width: '100%', padding: '10px 13px', borderRadius: 10,
    border: `1.5px solid ${borderC}`,
    background: dark ? '#13151f' : '#f8fafc',
    color: textC, fontSize: 13, outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
  };
  const labelStyle = {
    display: 'block', fontSize: 10, fontWeight: 700,
    letterSpacing: '0.1em', color: tc, marginBottom: 6,
    textTransform: 'uppercase', fontFamily: "'Syne', sans-serif",
  };
  const sectionTitle = {
    fontSize: 14, fontWeight: 800, color: textC, marginBottom: 16,
    fontFamily: "'Syne', sans-serif", display: 'flex', alignItems: 'center', gap: 8,
  };

  const Toggle = ({ checked, onChange }) => (
    <div onClick={() => onChange(!checked)} style={{ width: 44, height: 24, borderRadius: 12, background: checked ? '#6366f1' : (dark ? '#2d3148' : '#e2e8f0'), cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 3, left: checked ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,.3)' }} />
    </div>
  );

  const ToggleRow = ({ label, desc, checked, onChange }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: `1px solid ${borderC}` }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: textC }}>{label}</div>
        {desc && <div style={{ fontSize: 11, color: tc, marginTop: 2 }}>{desc}</div>}
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );

  return (
    <div style={{ maxWidth: 640 }}>
      {/* Profile */}
      <div style={card}>
        <div style={sectionTitle}><Ic.User /> Profile</div>
        <div className="settings-grid">
          <div>
            <label style={labelStyle}>Display Name</label>
            <input style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input style={inputStyle} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label style={labelStyle}>Currency</label>
          <select style={inputStyle} value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
            <option value="INR">🇮🇳 INR — Indian Rupee</option>
            <option value="USD">🇺🇸 USD — US Dollar</option>
            <option value="EUR">🇪🇺 EUR — Euro</option>
            <option value="GBP">🇬🇧 GBP — British Pound</option>
          </select>
        </div>
      </div>

      {/* Budget Goals */}
      <div style={card}>
        <div style={sectionTitle}><Ic.Target /> Budget & Goals</div>
        <div className="settings-grid">
          <div>
            <label style={labelStyle}>Monthly Budget (₹)</label>
            <input style={inputStyle} type="number" value={form.monthlyBudget} onChange={e => setForm({ ...form, monthlyBudget: parseFloat(e.target.value) || 0 })} placeholder="50000" />
          </div>
          <div>
            <label style={labelStyle}>Savings Goal (%)</label>
            <input style={inputStyle} type="number" min="0" max="100" value={form.savingsGoal} onChange={e => setForm({ ...form, savingsGoal: parseFloat(e.target.value) || 0 })} placeholder="30" />
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: tc }}>Savings goal progress</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: form.savingsGoal >= 20 ? '#10b981' : '#f59e0b' }}>{form.savingsGoal}% target</span>
          </div>
          <div style={{ height: 8, borderRadius: 8, background: dark ? '#2d3148' : '#f1f5f9', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.min(form.savingsGoal, 100)}%`, borderRadius: 8, background: form.savingsGoal >= 20 ? 'linear-gradient(90deg,#10b981,#34d399)' : 'linear-gradient(90deg,#f59e0b,#fbbf24)', transition: 'width 0.4s ease' }} />
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div style={card}>
        <div style={sectionTitle}><Ic.Settings /> Preferences</div>
        <ToggleRow label="Dark Mode" desc="Use dark theme across the app" checked={dark} onChange={() => dispatch({ type: 'TOGGLE_DARK' })} />
        <ToggleRow label="Notifications" desc="Budget alerts and spending reminders" checked={form.notifications} onChange={v => setForm({ ...form, notifications: v })} />
      </div>

      {/* Access Control */}
      <div style={card}>
        <div style={sectionTitle}><Ic.Shield /> Access Control</div>
        <label style={labelStyle}>Current Role</label>
        <select style={inputStyle} value={role} onChange={e => dispatch({ type: 'SET_ROLE', payload: e.target.value })}>
          <option value="admin">👑 Admin — Full access</option>
          <option value="viewer">👁 Viewer — Read-only</option>
        </select>
        <div style={{ fontSize: 11, color: tc, marginTop: 7, lineHeight: 1.55 }}>
          {role === 'admin' ? 'Admin role allows adding, editing, and deleting transactions.' : 'Viewer role is read-only. Switch to Admin to modify data.'}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button
          onClick={handleSave}
          style={{ padding: '12px 28px', borderRadius: 11, border: 'none', background: saved ? '#10b981' : 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit', fontSize: 13, display: 'flex', alignItems: 'center', gap: 7, transition: 'background 0.3s' }}
        >
          {saved ? '✓ Saved!' : <><Ic.Save /> Save Changes</>}
        </button>
        {saved && <span style={{ fontSize: 12, color: '#10b981', fontWeight: 600 }}>Settings updated successfully</span>}
      </div>
    </div>
  );
}
