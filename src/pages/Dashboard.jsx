import { useMemo, useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { COLORS, getMonthlyData, getCategoryData } from '../utils/data';
import { fmt } from '../utils/helpers';
import SummaryCard from '../components/SummaryCard';
import ChartTooltip from '../components/ChartTooltip';

const COINS = [
  { id: 'bitcoin', symbol: 'BTC', emoji: '₿' },
  { id: 'ethereum', symbol: 'ETH', emoji: 'Ξ' },
  { id: 'solana', symbol: 'SOL', emoji: '◎' },
  { id: 'ripple', symbol: 'XRP', emoji: '✕' },
];

function CryptoTicker({ dark }) {
  const [prices, setPrices] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  async function fetchPrices() {
    setLoading(true);
    try {
      const ids = COINS.map(c => c.id).join(',');
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=inr,usd&include_24hr_change=true`
      );
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      setPrices(data);
      setLastUpdated(new Date());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  const tc = dark ? '#64748b' : '#94a3b8';
  const textC = dark ? '#e2e8f0' : '#1e293b';
  const borderC = dark ? '#2d3148' : '#e5e7eb';
  const card = {
    background: dark ? '#1a1d2e' : '#fff',
    borderRadius: 16, padding: '18px 16px',
    border: `1px solid ${borderC}`,
    boxShadow: dark ? '0 4px 20px rgba(0,0,0,.2)' : '0 4px 20px rgba(0,0,0,.05)',
  };

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 13, color: textC, fontFamily: "'Syne', sans-serif" }}>🪙 Live Crypto Prices</div>
          <div style={{ fontSize: 10, color: tc, marginTop: 1 }}>
            {loading ? 'Fetching…' : error ? 'Could not load prices' : lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : ''}
          </div>
        </div>
        <button
          onClick={fetchPrices}
          disabled={loading}
          style={{ padding: '5px 12px', borderRadius: 8, border: `1px solid ${borderC}`, background: 'none', color: tc, fontSize: 11, cursor: loading ? 'default' : 'pointer', fontFamily: 'inherit', fontWeight: 600 }}
        >
          {loading ? '⟳ …' : '⟳ Refresh'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
        {COINS.map(c => {
          const d = prices?.[c.id];
          const change = d?.inr_24h_change ?? d?.usd_24h_change ?? 0;
          const isPos = change >= 0;
          return (
            <div key={c.id} style={{ padding: '12px 14px', borderRadius: 10, background: dark ? '#13151f' : '#f8fafc', border: `1px solid ${borderC}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: tc, fontFamily: "'Syne', sans-serif" }}>{c.symbol}</span>
                <span style={{ fontSize: 16 }}>{c.emoji}</span>
              </div>
              {loading && !d ? (
                <>
                  <div style={{ height: 14, borderRadius: 4, background: dark ? '#2d3148' : '#e2e8f0', marginBottom: 6, width: '80%' }} />
                  <div style={{ height: 10, borderRadius: 4, background: dark ? '#2d3148' : '#e2e8f0', width: '50%' }} />
                </>
              ) : error && !d ? (
                <div style={{ fontSize: 11, color: tc }}>—</div>
              ) : d ? (
                <>
                  <div style={{ fontSize: 13, fontWeight: 800, color: textC, fontFamily: "'DM Mono', monospace", letterSpacing: '-0.3px', wordBreak: 'break-all' }}>
                    ₹{d.inr >= 100000 ? `${(d.inr / 100000).toFixed(2)}L` : d.inr?.toLocaleString('en-IN') ?? '—'}
                  </div>
                  <div style={{ fontSize: 10, marginTop: 4, color: isPos ? '#10b981' : '#f43f5e', fontWeight: 700 }}>
                    {isPos ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
                  </div>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { state } = useApp();
  const { darkMode: dark, transactions: txs } = state;

  const monthly = useMemo(() => getMonthlyData(txs), [txs]);
  const catData = useMemo(() => getCategoryData(txs), [txs]);

  const thisM = new Date().toISOString().slice(0, 7);
  const lastM = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);
  const tInc = txs.filter(t => t.date.startsWith(thisM) && t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const tExp = txs.filter(t => t.date.startsWith(thisM) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const lExp = txs.filter(t => t.date.startsWith(lastM) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalBal =
    txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0) -
    txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const expChg = lExp ? ((tExp - lExp) / lExp) * 100 : 0;

  const gc = dark ? '#252840' : '#f1f5f9';
  const tc = dark ? '#64748b' : '#94a3b8';
  const card = {
    background: dark ? '#1a1d2e' : '#fff',
    borderRadius: 16, padding: '18px 16px',
    border: `1px solid ${dark ? '#2d3148' : '#e5e7eb'}`,
    boxShadow: dark ? '0 4px 20px rgba(0,0,0,.2)' : '0 4px 20px rgba(0,0,0,.05)',
  };
  const cardTitle = { fontWeight: 800, fontSize: 13, color: dark ? '#e2e8f0' : '#1e293b', marginBottom: 2, fontFamily: "'Syne', sans-serif" };
  const cardSub = { fontSize: 11, color: tc, marginBottom: 14 };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="grid-4">
        <SummaryCard label="Total Balance" value={fmt(totalBal)} icon="💎" accentColor={COLORS.accent} dark={dark} />
        <SummaryCard label="Month Income" value={fmt(tInc)} icon="📈" accentColor={COLORS.income} dark={dark} />
        <SummaryCard label="Month Expenses" value={fmt(tExp)} change={expChg} icon="📉" accentColor={COLORS.expense} dark={dark} />
        <SummaryCard label="Transactions" value={txs.length} icon="🔖" accentColor={COLORS.gold} dark={dark} />
      </div>

      <CryptoTicker dark={dark} />

      <div className="grid-3-2">
        <div style={card}>
          <div style={cardTitle}>6-Month Cash Flow</div>
          <div style={cardSub}>Income vs Expenses trend</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthly} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.income} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.income} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.expense} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.expense} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gc} vertical={false} />
              <XAxis dataKey="month" tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
              <Tooltip content={<ChartTooltip dark={dark} />} />
              <Area type="monotone" dataKey="income" stroke={COLORS.income} strokeWidth={2.5} fill="url(#gi)" name="Income" />
              <Area type="monotone" dataKey="expense" stroke={COLORS.expense} strokeWidth={2.5} fill="url(#ge)" name="Expense" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={card}>
          <div style={cardTitle}>Spending Breakdown</div>
          <div style={cardSub}>By category</div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                {catData.map((_, i) => <Cell key={i} fill={COLORS.cat[i % COLORS.cat.length]} />)}
              </Pie>
              <Tooltip content={<ChartTooltip dark={dark} />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 8 }}>
            {catData.slice(0, 5).map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                <span style={{ width: 7, height: 7, borderRadius: 2, background: COLORS.cat[i % COLORS.cat.length], flexShrink: 0 }} />
                <span style={{ flex: 1, color: tc, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</span>
                <span style={{ fontWeight: 700, color: dark ? '#e2e8f0' : '#1e293b', fontSize: 10 }}>
                  {Math.round(d.value / catData.reduce((s, x) => s + x.value, 0) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={cardTitle}>Monthly Net Balance</div>
        <div style={cardSub}>Savings per month</div>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={monthly} margin={{ top: 5, right: 5, left: -15, bottom: 0 }} barCategoryGap="35%">
            <CartesianGrid strokeDasharray="3 3" stroke={gc} vertical={false} />
            <XAxis dataKey="month" tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
            <Tooltip content={<ChartTooltip dark={dark} />} />
            <Bar dataKey="balance" name="Net Balance" radius={[6, 6, 0, 0]}>
              {monthly.map((m, i) => <Cell key={i} fill={m.balance >= 0 ? COLORS.income : COLORS.expense} fillOpacity={0.85} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={card}>
        <div style={cardTitle}>Recent Activity</div>
        <div style={cardSub}>Latest 5 transactions</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {txs.slice(0, 5).map(tx => (
            <div key={tx.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 11, background: dark ? '#13151f' : '#f8fafc', border: `1px solid ${dark ? '#1e2236' : '#f1f5f9'}` }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0, background: tx.type === 'income' ? `${COLORS.income}18` : `${COLORS.expense}18` }}>
                {tx.type === 'income' ? '📥' : '📤'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: dark ? '#e2e8f0' : '#1e293b', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.name}</div>
                <div style={{ fontSize: 10, color: tc }}>{tx.date} · {tx.category}</div>
              </div>
              <div style={{ fontWeight: 800, fontFamily: "'DM Mono', monospace", color: tx.type === 'income' ? COLORS.income : COLORS.expense, fontSize: 13, flexShrink: 0 }}>
                {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
