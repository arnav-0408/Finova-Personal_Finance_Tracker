import { useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { COLORS, getMonthlyData, getCategoryData } from '../utils/data';
import { fmt } from '../utils/helpers';
import ChartTooltip from '../components/ChartTooltip';

export default function Insights() {
  const { state } = useApp();
  const { darkMode: dark, transactions: txs } = state;

  const catData = useMemo(() => getCategoryData(txs), [txs]);
  const monthly = useMemo(() => getMonthlyData(txs), [txs]);

  const thisM = new Date().toISOString().slice(0, 7);
  const lastM = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);
  const tExp = txs.filter(t => t.date.startsWith(thisM) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const lExp = txs.filter(t => t.date.startsWith(lastM) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExp = catData.reduce((s, x) => s + x.value, 0);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExp) / totalIncome * 100).toFixed(1) : 0;

  const savings = monthly.map(m => ({
    ...m,
    rate: m.income > 0 ? parseFloat(((m.income - m.expense) / m.income * 100).toFixed(1)) : 0,
  }));
  const bestSavings = savings.length ? savings.reduce((a, b) => a.rate > b.rate ? a : b) : null;
  const top = catData[0];

  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const amount = txs.filter(t => t.date === dateStr && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { day: dayName, amount };
  });

  const gc = dark ? '#252840' : '#f1f5f9';
  const tc = dark ? '#64748b' : '#94a3b8';
  const textC = dark ? '#e2e8f0' : '#1e293b';
  const card = {
    background: dark ? '#1a1d2e' : '#fff',
    borderRadius: 14, padding: 18,
    border: `1px solid ${dark ? '#2d3148' : '#e5e7eb'}`,
    boxShadow: dark ? '0 4px 16px rgba(0,0,0,.2)' : '0 4px 16px rgba(0,0,0,.05)',
  };
  const cardTitle = { fontWeight: 800, fontSize: 13, color: textC, marginBottom: 2, fontFamily: "'Syne', sans-serif" };
  const cardSub = { fontSize: 11, color: tc, marginBottom: 14 };

  const InsightCard = ({ emoji, title, body, accent }) => (
    <div style={{ ...card, borderLeft: `3px solid ${accent}` }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{emoji}</div>
      <div style={{ fontWeight: 700, color: textC, fontSize: 13, marginBottom: 5, fontFamily: "'Syne', sans-serif" }}>{title}</div>
      <div style={{ fontSize: 12, color: tc, lineHeight: 1.65 }}>{body}</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="grid-auto">
        <InsightCard emoji="🏆" title="Top Spending"
          body={top ? `${top.name} is your biggest expense at ${fmt(top.value)} (${Math.round(top.value / totalExp * 100)}%).` : 'No expense data yet.'}
          accent={COLORS.expense} />
        <InsightCard emoji="📊" title="Month-over-Month"
          body={lExp > 0 ? `Expenses ${tExp > lExp ? 'increased 📈' : 'decreased 📉'} by ${fmt(Math.abs(tExp - lExp))} (${Math.abs(((tExp - lExp) / lExp) * 100).toFixed(1)}%) vs last month.` : 'Not enough data.'}
          accent={COLORS.accent} />
        <InsightCard emoji="💡" title="Best Savings Month"
          body={bestSavings ? `${bestSavings.month} was your strongest month with a ${bestSavings.rate}% savings rate.` : 'No data yet.'}
          accent={COLORS.income} />
        <InsightCard emoji="⚠️" title="Spending Alert"
          body={tExp > lExp * 1.1 ? 'Spending is 10%+ above last month. Review discretionary expenses.' : 'Spending is within healthy range. Great job!'}
          accent={tExp > lExp * 1.1 ? COLORS.gold : COLORS.income} />
      </div>

      <div style={card}>
        <div style={cardTitle}>Savings Rate Over Time</div>
        <div style={cardSub}>% of income retained each month</div>
        <ResponsiveContainer width="100%" height={170}>
          <LineChart data={savings} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gc} vertical={false} />
            <XAxis dataKey="month" tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
            <Tooltip content={<ChartTooltip dark={dark} />} />
            <Line type="monotone" dataKey="rate" stroke={COLORS.accent} strokeWidth={2.5} dot={{ fill: COLORS.accent, r: 4, strokeWidth: 2, stroke: dark ? '#1a1d2e' : '#fff' }} name="Savings Rate" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={card}>
        <div style={cardTitle}>Last 7 Days Spending</div>
        <div style={cardSub}>Daily expense breakdown</div>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }} barCategoryGap="35%">
            <CartesianGrid strokeDasharray="3 3" stroke={gc} vertical={false} />
            <XAxis dataKey="day" tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
            <Tooltip content={<ChartTooltip dark={dark} />} />
            <Bar dataKey="amount" name="Spent" radius={[6, 6, 0, 0]} fill={COLORS.expense} fillOpacity={0.8} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={card}>
        <div style={cardTitle}>Expense Category Breakdown</div>
        <div style={cardSub}>Comparison across all categories</div>
        <ResponsiveContainer width="100%" height={Math.max(180, catData.length * 32)}>
          <BarChart data={catData} layout="vertical" margin={{ top: 0, right: 20, left: 64, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gc} horizontal={false} />
            <XAxis type="number" tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
            <YAxis type="category" dataKey="name" tick={{ fill: tc, fontSize: 10 }} axisLine={false} tickLine={false} width={60} />
            <Tooltip content={<ChartTooltip dark={dark} />} />
            <Bar dataKey="value" name="Amount" radius={[0, 6, 6, 0]}>
              {catData.map((_, i) => <Cell key={i} fill={COLORS.cat[i % COLORS.cat.length]} fillOpacity={0.85} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-auto">
        {[
          { label: 'Total Income', value: fmt(totalIncome), color: COLORS.income, icon: '📈' },
          { label: 'Total Expenses', value: fmt(totalExp), color: COLORS.expense, icon: '📉' },
          { label: 'Savings Rate', value: `${savingsRate}%`, color: COLORS.accent, icon: '💰' },
          { label: 'Categories', value: catData.length, color: COLORS.gold, icon: '🗂️' },
        ].map(s => (
          <div key={s.label} style={{ ...card, textAlign: 'center' }}>
            <div style={{ fontSize: 26, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.color, fontFamily: "'DM Mono', monospace" }}>{s.value}</div>
            <div style={{ fontSize: 10, color: tc, marginTop: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: "'Syne', sans-serif" }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
