import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip as PieTooltip,
} from 'recharts';
import api from '../api/axios';

const fmt = (n) => `$${parseFloat(n || 0).toFixed(2)}`;
const fmtDate = (d) => (d ? String(d).slice(0, 10) : '—');

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions')
      .then((res) => setTransactions(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + parseFloat(t.amount), 0);
  const totalExpenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);
  const netBalance = totalIncome - totalExpenses;

  const monthlyMap = {};
  transactions.forEach((t) => {
    const mo = t.date.slice(0, 7);
    if (!monthlyMap[mo]) monthlyMap[mo] = { month: mo, income: 0, expenses: 0 };
    if (t.type === 'income') monthlyMap[mo].income += parseFloat(t.amount);
    else monthlyMap[mo].expenses += parseFloat(t.amount);
  });
  const barData = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);

  const catMap = {};
  transactions.filter((t) => t.type === 'expense').forEach((t) => {
    if (!catMap[t.category_name]) catMap[t.category_name] = { name: t.category_name, value: 0, color: t.category_color };
    catMap[t.category_name].value += parseFloat(t.amount);
  });
  const pieData = Object.values(catMap).sort((a, b) => b.value - a.value).slice(0, 8);

  const recent = transactions.slice(0, 6);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-wrapper">
      <div className="summary-cards">
        <div className="card summary-card income-card">
          <span className="card-label">Total Income</span>
          <span className="card-value">{fmt(totalIncome)}</span>
        </div>
        <div className="card summary-card expense-card">
          <span className="card-label">Total Expenses</span>
          <span className="card-value">{fmt(totalExpenses)}</span>
        </div>
        <div className={`card summary-card ${netBalance >= 0 ? 'income-card' : 'expense-card'}`}>
          <span className="card-label">Net Balance</span>
          <span className="card-value">{fmt(netBalance)}</span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3 className="chart-title">Monthly Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
              <Legend />
              <Bar dataKey="income" fill="var(--success)" name="Income" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="var(--danger)" name="Expenses" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <h3 className="chart-title">Spending by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <PieTooltip formatter={(v) => `$${v.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="empty-state">No expense data yet.</p>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Recent Transactions</h3>
        {recent.length === 0 ? (
          <p className="empty-state">No transactions yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((tx) => (
                  <tr key={tx.id}>
                    <td>{fmtDate(tx.date)}</td>
                    <td>{tx.description}</td>
                    <td><span className="category-chip" style={{ background: tx.category_color + '22', color: tx.category_color }}>{tx.category_name}</span></td>
                    <td><span className={`type-badge type-${tx.type}`}>{tx.type}</span></td>
                    <td className={`amount ${tx.type}`}>{tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
