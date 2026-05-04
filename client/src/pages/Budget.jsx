import { useEffect, useState } from 'react';
import api from '../api/axios';

const currentMonth = () => new Date().toISOString().slice(0, 7);

export default function Budget() {
  const [budgetStatus, setBudgetStatus] = useState([]);
  const [categories, setCategories] = useState([]);
  const [month, setMonth] = useState(currentMonth());
  const [editingId, setEditingId] = useState(null);
  const [editLimit, setEditLimit] = useState('');
  const [newBudget, setNewBudget] = useState({ category_id: '', monthly_limit: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStatus = () =>
    api.get('/budgets/status', { params: { month } })
      .then((res) => setBudgetStatus(res.data));

  useEffect(() => {
    Promise.all([
      api.get('/categories').then((r) => setCategories(r.data)),
      fetchStatus(),
    ]).finally(() => setLoading(false));
  }, [month]);

  const handleUpdateLimit = async (budget) => {
    if (!editLimit || parseFloat(editLimit) <= 0) return setError('Limit must be positive');
    await api.post('/budgets', { category_id: budget.category_id, monthly_limit: editLimit, month });
    setEditingId(null);
    setEditLimit('');
    setError('');
    fetchStatus();
  };

  const handleAddBudget = async (e) => {
    e.preventDefault();
    if (!newBudget.category_id || !newBudget.monthly_limit) return setError('Category and limit required');
    await api.post('/budgets', { ...newBudget, month });
    setNewBudget({ category_id: '', monthly_limit: '' });
    setError('');
    fetchStatus();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    await api.delete(`/budgets/${id}`);
    fetchStatus();
  };

  const getBarColor = (pct) => pct >= 100 ? 'var(--danger)' : pct >= 80 ? 'var(--warning)' : 'var(--success)';

  const budgetCatIds = new Set(budgetStatus.map((b) => b.category_id));
  const availableCats = categories.filter((c) => !budgetCatIds.has(c.id));

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-wrapper">
      {error && <div className="form-error">{error}</div>}
      <div className="card">
        <div className="section-header">
          <h3 className="section-title">Budget Month</h3>
          <input className="input" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </div>

      <div className="budget-grid">
        {budgetStatus.map((b) => {
          const pct = Math.min(b.percentage, 100);
          return (
            <div key={b.id} className="card budget-card">
              <div className="budget-card-header">
                <span className="category-chip" style={{ background: b.category_color + '22', color: b.category_color }}>{b.category_name}</span>
                <div className="budget-card-actions">
                  <button className="btn btn-sm btn-secondary" onClick={() => { setEditingId(b.id); setEditLimit(b.monthly_limit); }}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.id)}>×</button>
                </div>
              </div>
              <div className="budget-amounts">
                <span className="budget-spent">${parseFloat(b.spent).toFixed(2)} spent</span>
                <span className="budget-limit">of ${parseFloat(b.monthly_limit).toFixed(2)}</span>
              </div>
              {editingId === b.id ? (
                <div className="budget-edit-row">
                  <input className="input input-sm" type="number" value={editLimit} onChange={(e) => setEditLimit(e.target.value)} min="0.01" step="0.01" />
                  <button className="btn btn-sm btn-primary" onClick={() => handleUpdateLimit(b)}>Save</button>
                  <button className="btn btn-sm btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
                </div>
              ) : (
                <div className="progress-bar-wrap">
                  <div className="progress-bar" style={{ width: `${pct}%`, background: getBarColor(b.percentage) }} />
                </div>
              )}
              <span className="budget-pct" style={{ color: getBarColor(b.percentage) }}>{b.percentage}%</span>
            </div>
          );
        })}
      </div>

      {availableCats.length > 0 && (
        <div className="card form-card">
          <h3 className="form-title">Add Budget</h3>
          <form className="form-row" onSubmit={handleAddBudget}>
            <select className="input" value={newBudget.category_id} onChange={(e) => setNewBudget((f) => ({ ...f, category_id: e.target.value }))} required>
              <option value="">Select category</option>
              {availableCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input className="input" type="number" placeholder="Monthly limit ($)" value={newBudget.monthly_limit} onChange={(e) => setNewBudget((f) => ({ ...f, monthly_limit: e.target.value }))} min="0.01" step="0.01" required />
            <button className="btn btn-primary" type="submit">Add Budget</button>
          </form>
        </div>
      )}
    </div>
  );
}
