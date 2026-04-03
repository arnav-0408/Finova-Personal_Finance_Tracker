import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, COLORS } from '../utils/data';
import { fmt, fmtDate } from '../utils/helpers';
import { Ic } from '../components/Icons';
import TxModal from '../components/TxModal';

function DeleteConfirm({ tx, onConfirm, onCancel, dark }) {
  const bg = dark ? '#13151f' : '#fff';
  const textC = dark ? '#e2e8f0' : '#1e293b';
  const tc = dark ? '#64748b' : '#94a3b8';
  return (
    <div
      onClick={e => e.target === e.currentTarget && onCancel()}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
    >
      <div style={{ background: bg, borderRadius: 20, padding: '24px 20px', width: '100%', maxWidth: 360, boxShadow: '0 32px 80px rgba(0,0,0,.5)', border: `1px solid ${dark ? '#2d3148' : '#e5e7eb'}`, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 10 }}>🗑️</div>
        <div style={{ fontSize: 16, fontWeight: 800, color: textC, marginBottom: 6, fontFamily: "'Syne', sans-serif" }}>Delete Transaction?</div>
        <div style={{ fontSize: 13, color: tc, marginBottom: 4 }}><strong style={{ color: textC }}>{tx.name}</strong></div>
        <div style={{ fontSize: 12, color: tc, marginBottom: 18 }}>
          {fmtDate(tx.date)} · {tx.category} ·{' '}
          <span style={{ fontFamily: "'DM Mono',monospace", color: tx.type === 'income' ? COLORS.income : COLORS.expense, fontWeight: 700 }}>
            {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
          </span>
        </div>
        <div style={{ fontSize: 12, color: tc, marginBottom: 20, padding: '10px 14px', borderRadius: 10, background: `${COLORS.expense}12`, border: `1px solid ${COLORS.expense}30` }}>
          This action cannot be undone.
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '10px', borderRadius: 10, border: `1.5px solid ${dark ? '#2d3148' : '#e2e8f0'}`, background: 'none', color: dark ? '#94a3b8' : '#64748b', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', fontSize: 13 }}>
            Cancel
          </button>
          <button onClick={onConfirm} style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#f43f5e,#e11d48)', color: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit', fontSize: 13 }}>
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Transactions() {
  const { state, dispatch } = useApp();
  const { transactions, filter, role, darkMode: dark, modal } = state;
  const isAdmin = role === 'admin';
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    let r = [...transactions];
    if (filter.type !== 'all') r = r.filter(t => t.type === filter.type);
    if (filter.category !== 'all') r = r.filter(t => t.category === filter.category);
    if (filter.search)
      r = r.filter(t =>
        t.name.toLowerCase().includes(filter.search.toLowerCase()) ||
        t.category.toLowerCase().includes(filter.search.toLowerCase())
      );
    const [field, dir] = filter.sort.split('-');
    r.sort((a, b) =>
      dir === 'asc'
        ? field === 'amount' ? a.amount - b.amount : a.date.localeCompare(b.date)
        : field === 'amount' ? b.amount - a.amount : b.date.localeCompare(a.date)
    );
    return r;
  }, [transactions, filter]);

  function exportCSV() {
    const rows = [
      ['Date', 'Name', 'Category', 'Type', 'Amount (INR)'],
      ...filtered.map(t => [t.date, t.name, t.category, t.type, t.amount]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv,' + encodeURIComponent(csv);
    a.download = 'transactions.csv';
    a.click();
  }

  const inp = {
    padding: '9px 12px', borderRadius: 10,
    border: `1.5px solid ${dark ? '#2d3148' : '#e2e8f0'}`,
    background: dark ? '#1a1d2e' : '#f8fafc',
    color: dark ? '#e2e8f0' : '#1e293b',
    fontSize: 12, outline: 'none', fontFamily: 'inherit',
  };
  const tc = dark ? '#64748b' : '#94a3b8';

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Toolbar */}
        <div className="toolbar">
          <div style={{ position: 'relative', flex: '1 1 160px', minWidth: 0 }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: tc }}>
              <Ic.Search />
            </span>
            <input
              value={filter.search}
              onChange={e => dispatch({ type: 'SET_FILTER', payload: { search: e.target.value } })}
              placeholder="Search…"
              style={{ ...inp, paddingLeft: 32, width: '100%', boxSizing: 'border-box' }}
            />
          </div>
          <select value={filter.type} onChange={e => dispatch({ type: 'SET_FILTER', payload: { type: e.target.value } })} style={inp}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={filter.category} onChange={e => dispatch({ type: 'SET_FILTER', payload: { category: e.target.value } })} style={{ ...inp, maxWidth: 140 }}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={filter.sort} onChange={e => dispatch({ type: 'SET_FILTER', payload: { sort: e.target.value } })} style={inp}>
            <option value="date-desc">Newest</option>
            <option value="date-asc">Oldest</option>
            <option value="amount-desc">High $</option>
            <option value="amount-asc">Low $</option>
          </select>
          <button onClick={exportCSV} style={{ ...inp, display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontWeight: 600, background: 'none', flexShrink: 0 }}>
            <Ic.Download /> <span className="hide-mobile">CSV</span>
          </button>
          {isAdmin && (
            <button
              onClick={() => dispatch({ type: 'SET_MODAL', payload: { type: 'add' } })}
              style={{ padding: '9px 16px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, fontFamily: 'inherit', flexShrink: 0 }}
            >
              <Ic.Plus /> Add
            </button>
          )}
        </div>

        <div style={{ fontSize: 11, color: tc }}>
          {filtered.length} transaction{filtered.length !== 1 ? 's' : ''} ·{' '}
          {filter.type !== 'all' || filter.category !== 'all' || filter.search ? 'filtered' : 'all'}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: tc }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>No transactions found</div>
              <div style={{ fontSize: 12 }}>Try adjusting your filters or add a new transaction</div>
            </div>
          ) : (
            filtered.map(tx => (
              <div
                key={tx.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 14px', borderRadius: 12,
                  background: dark ? '#1a1d2e' : '#fff',
                  border: `1px solid ${dark ? '#2d3148' : '#e5e7eb'}`,
                  transition: 'transform .12s, box-shadow .12s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(3px)'; e.currentTarget.style.boxShadow = dark ? '0 4px 20px rgba(0,0,0,.3)' : '0 4px 20px rgba(0,0,0,.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0, background: tx.type === 'income' ? `${COLORS.income}18` : `${COLORS.expense}18` }}>
                  {tx.type === 'income' ? '📥' : '📤'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: dark ? '#e2e8f0' : '#1e293b', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.name}</div>
                  <div style={{ fontSize: 10, color: tc, marginTop: 2 }}>
                    {fmtDate(tx.date)} ·{' '}
                    <span style={{ padding: '1px 6px', borderRadius: 20, background: dark ? '#2d3148' : '#f1f5f9', fontWeight: 600 }}>{tx.category}</span>
                  </div>
                </div>
                <div style={{ fontWeight: 800, fontFamily: "'DM Mono', monospace", color: tx.type === 'income' ? COLORS.income : COLORS.expense, fontSize: 13, flexShrink: 0 }}>
                  {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                </div>
                {isAdmin && (
                  <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                    <button
                      onClick={() => dispatch({ type: 'SET_MODAL', payload: { type: 'edit', tx } })}
                      title="Edit"
                      style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${dark ? '#2d3148' : '#e2e8f0'}`, background: 'none', color: dark ? '#94a3b8' : '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Ic.Edit />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(tx)}
                      title="Delete"
                      style={{ width: 30, height: 30, borderRadius: 8, border: `1.5px solid ${COLORS.expense}60`, background: `${COLORS.expense}10`, color: COLORS.expense, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      onMouseEnter={e => e.currentTarget.style.background = `${COLORS.expense}25`}
                      onMouseLeave={e => e.currentTarget.style.background = `${COLORS.expense}10`}
                    >
                      <Ic.Trash />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {modal && (
        <TxModal existing={modal.tx} onClose={() => dispatch({ type: 'SET_MODAL', payload: null })} dark={dark} />
      )}

      {deleteTarget && (
        <DeleteConfirm
          tx={deleteTarget}
          dark={dark}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => { dispatch({ type: 'DELETE_TX', payload: deleteTarget.id }); setDeleteTarget(null); }}
        />
      )}
    </>
  );
}
