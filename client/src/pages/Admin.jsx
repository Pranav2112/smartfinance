import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [catBreakdown, setCatBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats').then((r) => setStats(r.data)),
      api.get('/admin/users').then((r) => setUsers(r.data)),
      api.get('/admin/category-breakdown').then((r) => setCatBreakdown(r.data)),
    ]).finally(() => setLoading(false));
  }, []);

  if (!user?.is_admin) return <Navigate to="/dashboard" replace />;
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-wrapper">
      <div className="summary-cards">
        <div className="card summary-card">
          <span className="card-label">Total Users</span>
          <span className="card-value">{stats?.totalUsers}</span>
        </div>
        <div className="card summary-card">
          <span className="card-label">Total Transactions</span>
          <span className="card-value">{stats?.totalTransactions}</span>
        </div>
        <div className="card summary-card income-card">
          <span className="card-label">Platform Income</span>
          <span className="card-value">${parseFloat(stats?.totalIncome || 0).toFixed(2)}</span>
        </div>
        <div className="card summary-card expense-card">
          <span className="card-label">Platform Expenses</span>
          <span className="card-value">${parseFloat(stats?.totalExpenses || 0).toFixed(2)}</span>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Spending by Category (All Users)</h3>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Total Spent</th>
                <th>Transactions</th>
                <th>Avg per Transaction</th>
              </tr>
            </thead>
            <tbody>
              {catBreakdown.map((c) => (
                <tr key={c.category_id}>
                  <td>
                    <span className="category-chip" style={{ background: c.category_color + '22', color: c.category_color }}>
                      {c.category_name}
                    </span>
                  </td>
                  <td>${parseFloat(c.total_amount).toFixed(2)}</td>
                  <td>{c.transaction_count}</td>
                  <td>${parseFloat(c.avg_per_transaction).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Registered Users</h3>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.is_admin ? <span className="admin-badge">Admin</span> : 'User'}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
