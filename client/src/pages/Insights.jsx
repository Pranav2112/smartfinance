import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../api/axios';

export default function Insights() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions')
      .then((r) => setTransactions(r.data))
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return d.toISOString().slice(0, 7);
  });

  const monthlyExpenses = {};
  last6Months.forEach((m) => { monthlyExpenses[m] = 0; });
  transactions.forEach((t) => {
    const mo = t.date.slice(0, 7);
    if (t.type === 'expense' && monthlyExpenses[mo] !== undefined) {
      monthlyExpenses[mo] += parseFloat(t.amount);
    }
  });

  const lineData = last6Months.map((m) => ({ month: m, expenses: parseFloat(monthlyExpenses[m].toFixed(2)) }));

  const currMonth = now.toISOString().slice(0, 7);
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7);
  const currSpend = monthlyExpenses[currMonth] || 0;
  const prevSpend = monthlyExpenses[prevMonth] || 0;
  const momChange = prevSpend > 0 ? ((currSpend - prevSpend) / prevSpend) * 100 : null;

  const catMap = {};
  transactions.filter((t) => t.type === 'expense').forEach((t) => {
    if (!catMap[t.category_name]) catMap[t.category_name] = { name: t.category_name, total: 0, count: 0, color: t.category_color };
    catMap[t.category_name].total += parseFloat(t.amount);
    catMap[t.category_name].count += 1;
  });
  const catBreakdown = Object.values(catMap).sort((a, b) => b.total - a.total);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-wrapper">
      <div className="summary-cards">
        <div className="card summary-card">
          <span className="card-label">This Month Expenses</span>
          <span className="card-value">${currSpend.toFixed(2)}</span>
        </div>
        <div className="card summary-card">
          <span className="card-label">Last Month Expenses</span>
          <span className="card-value">${prevSpend.toFixed(2)}</span>
        </div>
        <div className={`card summary-card ${momChange === null ? '' : momChange > 0 ? 'expense-card' : 'income-card'}`}>
          <span className="card-label">Month-over-Month Change</span>
          <span className="card-value">
            {momChange === null ? 'N/A' : `${momChange > 0 ? '+' : ''}${momChange.toFixed(1)}%`}
          </span>
        </div>
      </div>

      <div className="card chart-card">
        <h3 className="chart-title">6-Month Expense Trend</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={lineData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
            <Legend />
            <Line type="monotone" dataKey="expenses" stroke="var(--danger)" strokeWidth={2} dot={{ r: 4 }} name="Expenses" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h3 className="section-title">Category Breakdown</h3>
        <div className="insights-cat-grid">
          {catBreakdown.length === 0 ? (
            <p className="empty-state">No expense data yet.</p>
          ) : (
            catBreakdown.map((c) => (
              <div key={c.name} className="insights-cat-card" style={{ borderLeft: `4px solid ${c.color}` }}>
                <span className="cat-name" style={{ color: c.color }}>{c.name}</span>
                <span className="cat-total">${c.total.toFixed(2)}</span>
                <span className="cat-count">{c.count} transaction{c.count !== 1 ? 's' : ''}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
