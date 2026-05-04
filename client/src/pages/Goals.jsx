import { useEffect, useState } from 'react';
import api from '../api/axios';

const EMPTY_FORM = { name: '', target_amount: '', saved_amount: '', deadline: '' };

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [addAmounts, setAddAmounts] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchGoals = () => api.get('/goals').then((r) => setGoals(r.data));

  useEffect(() => {
    fetchGoals().finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/goals', form);
      setForm(EMPTY_FORM);
      fetchGoals();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create goal');
    }
  };

  const handleAddSavings = async (goal) => {
    const amt = parseFloat(addAmounts[goal.id] || 0);
    if (!amt || amt <= 0) return;
    const newSaved = parseFloat(goal.saved_amount) + amt;
    await api.put(`/goals/${goal.id}`, { saved_amount: newSaved });
    setAddAmounts((m) => ({ ...m, [goal.id]: '' }));
    fetchGoals();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    await api.delete(`/goals/${id}`);
    fetchGoals();
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-wrapper">
      <div className="card form-card">
        <h3 className="form-title">New Savings Goal</h3>
        {error && <p className="form-error">{error}</p>}
        <form onSubmit={handleCreate}>
          <div className="form-row">
            <div className="form-group">
              <label>Goal Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Emergency Fund" required />
            </div>
            <div className="form-group">
              <label>Target Amount ($)</label>
              <input className="input" type="number" value={form.target_amount} onChange={(e) => setForm((f) => ({ ...f, target_amount: e.target.value }))} min="0.01" step="0.01" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Already Saved ($)</label>
              <input className="input" type="number" value={form.saved_amount} onChange={(e) => setForm((f) => ({ ...f, saved_amount: e.target.value }))} min="0" step="0.01" />
            </div>
            <div className="form-group">
              <label>Deadline (optional)</label>
              <input className="input" type="date" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
            </div>
          </div>
          <button className="btn btn-primary" type="submit">Create Goal</button>
        </form>
      </div>

      <div className="goals-grid">
        {goals.length === 0 && <p className="empty-state">No savings goals yet.</p>}
        {goals.map((g) => {
          const saved = parseFloat(g.saved_amount);
          const target = parseFloat(g.target_amount);
          const pct = target > 0 ? Math.min(Math.round((saved / target) * 100), 100) : 0;
          const complete = saved >= target;
          return (
            <div key={g.id} className={`card goal-card${complete ? ' goal-complete' : ''}`}>
              <div className="goal-header">
                <h4 className="goal-name">{g.name}</h4>
                {complete && <span className="goal-badge">✓ Complete</span>}
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(g.id)}>×</button>
              </div>
              <div className="goal-amounts">
                <span>${saved.toFixed(2)} saved</span>
                <span>of ${target.toFixed(2)}</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar" style={{ width: `${pct}%`, background: complete ? 'var(--success)' : 'var(--primary)' }} />
              </div>
              <div className="goal-footer">
                <span className="goal-pct">{pct}%</span>
                {g.deadline && <span className="goal-deadline">Due: {g.deadline}</span>}
              </div>
              {!complete && (
                <div className="goal-add-row">
                  <input
                    className="input input-sm"
                    type="number"
                    placeholder="Add amount..."
                    value={addAmounts[g.id] || ''}
                    onChange={(e) => setAddAmounts((m) => ({ ...m, [g.id]: e.target.value }))}
                    min="0.01" step="0.01"
                  />
                  <button className="btn btn-sm btn-primary" onClick={() => handleAddSavings(g)}>Add</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
