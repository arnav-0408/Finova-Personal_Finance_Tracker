export const COLORS = {
  income: '#10b981',
  expense: '#f43f5e',
  accent: '#6366f1',
  accentAlt: '#8b5cf6',
  gold: '#f59e0b',
  sky: '#0ea5e9',
  cat: ['#6366f1','#10b981','#f59e0b','#f43f5e','#0ea5e9','#8b5cf6','#ec4899','#14b8a6'],
};

export const CATEGORIES = [
  'Housing','Food','Transport','Entertainment',
  'Health','Shopping','Education','Salary','Freelance','Investment',
];

export const EXPENSE_CATS = ['Housing','Food','Transport','Entertainment','Health','Shopping','Education'];
export const INCOME_CATS = ['Salary','Freelance','Investment'];

const MERCHANTS = {
  Housing: ['Rent Payment','Utility Bill','Internet'],
  Food: ['Swiggy','Zomato','Grocery Store','Café Coffee Day'],
  Transport: ['Ola','Uber','Metro Card','Fuel'],
  Entertainment: ['Netflix','Spotify','BookMyShow','Steam'],
  Health: ['Apollo Pharmacy','Gym Membership','Doctor Visit'],
  Shopping: ['Amazon','Myntra','Nykaa'],
  Education: ['Udemy','Coursera','Books'],
  Salary: ['Monthly Salary','Bonus'],
  Freelance: ['Client Project','Consulting'],
  Investment: ['Dividend','Stock Returns'],
};

export function genTx(n = 60) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const isIncome = Math.random() < 0.25;
    const type = isIncome ? 'income' : 'expense';
    const cat = isIncome
      ? INCOME_CATS[Math.floor(Math.random() * INCOME_CATS.length)]
      : EXPENSE_CATS[Math.floor(Math.random() * EXPENSE_CATS.length)];
    const daysAgo = Math.floor(Math.random() * 120);
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    const m = MERCHANTS[cat];
    const name = m[Math.floor(Math.random() * m.length)];
    const amount =
      type === 'income'
        ? Math.round(((Math.random() * 40000 + 5000) / 100) * 100)
        : Math.round(((Math.random() * 8000 + 100) / 10) * 10);
    return {
      id: `tx-${i}`,
      date: d.toISOString().split('T')[0],
      name,
      category: cat,
      type,
      amount,
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export function getMonthlyData(txs) {
  const map = {};
  txs.forEach((t) => {
    const [y, m] = t.date.split('-');
    const key = `${y}-${m}`;
    if (!map[key]) map[key] = { month: key, income: 0, expense: 0 };
    map[key][t.type] += t.amount;
  });
  return Object.values(map)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6)
    .map((m) => ({
      ...m,
      month: new Date(m.month + '-01').toLocaleDateString('en-IN', {
        month: 'short',
        year: '2-digit',
      }),
      balance: m.income - m.expense,
    }));
}

export function getCategoryData(txs) {
  const map = {};
  txs
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}
