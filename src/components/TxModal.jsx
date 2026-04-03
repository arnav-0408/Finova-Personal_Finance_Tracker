import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../utils/data';
import { Ic } from './Icons';

const COLORS = { expense: '#f43f5e' };

export default function TxModal({ existing, onClose, dark }) {
  const { dispatch } = useApp();
  const blank = {
    name: '',
    amount: '',
    category: 'Food',
    type: 'expense',
    date: new Date().toISOString().split('T')[0],
  };
  const [form, setForm] = useState(existing ? { ...existing, amount: String(existing.amount) } : blank);
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.amount || isNaN(parseFloat(form.amount)) || parseFloat(form.amount) <= 0)
      e.amount = 'Valid amount required';
    if (!form.date) e.date = 'Date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function save() {
    if (!validate()) return;
    const tx = { ...form, amount: parseFloat(form.amount), id: existing?.id || `tx-${Date.now()}` };
    dispatch({ type: existing ? 'EDIT_TX' : 'ADD_TX', payload: tx });
    onClose();
  }

  const bg = dark ? '#13151f' : '#fff';
  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 10,
    border: `1.5px solid ${dark ? '#2d3148' : '#e2e8f0'}`,
    background: dark ? '#1a1d2e' : '#f8fafc',
    color: dark ? '#e2e8f0' : '#1e293b', fontSize: 13, outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
  };
  const label = {
    display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
    color: dark ? '#64748b' : '#94a3b8', marginBottom: 5, textTransform: 'uppercase',
    fontFamily: "'Syne', sans-serif",
  };
  const errStyle = { fontSize: 11, color: COLORS.expense, marginTop: 3 };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
    >
      <div style={{ background: bg, borderRadius: 20, padding: 28, width: '100%', maxWidth: 420, boxShadow: '0 32px 80px rgba(0,0,0,.5)', border: `1px solid ${dark ? '#2d3148' : '#e5e7eb'}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <span style={{ fontSize: 17, fontWeight: 800, color: dark ? '#e2e8f0' : '#1e293b', fontFamily: "'Syne', sans-serif" }}>
            {existing ? 'Edit' : 'New'} Transaction
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: dark ? '#64748b' : '#94a3b8', padding: 4, display: 'flex' }}>
            <Ic.X />
          </button>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={label}>Merchant / Description</label>
          <input
            style={{ ...inputStyle, borderColor: errors.name ? COLORS.expense : undefined }}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Netflix, Salary..."
          />
          {errors.name && <div style={errStyle}>{errors.name}</div>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
          <div>
            <label style={label}>Type</label>
            <select style={inputStyle} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="expense">💸 Expense</option>
              <option value="income">💰 Income</option>
            </select>
          </div>
          <div>
            <label style={label}>Category</label>
            <select style={inputStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 22 }}>
          <div>
            <label style={label}>Amount (₹)</label>
            <input
              style={{ ...inputStyle, borderColor: errors.amount ? COLORS.expense : undefined }}
              type="number" value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0"
            />
            {errors.amount && <div style={errStyle}>{errors.amount}</div>}
          </div>
          <div>
            <label style={label}>Date</label>
            <input style={inputStyle} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '10px 20px', borderRadius: 10, border: `1.5px solid ${dark ? '#2d3148' : '#e2e8f0'}`, background: 'none', color: dark ? '#94a3b8' : '#64748b', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', fontSize: 13 }}>
            Cancel
          </button>
          <button onClick={save} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit', fontSize: 13 }}>
            {existing ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
}
