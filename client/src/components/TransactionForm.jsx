import { useState, useEffect } from 'react';

const EMPTY = {
  type: 'expense',
  description: '',
  amount: '',
  category_id: '',
  date: new Date().toISOString().slice(0, 10),
  is_recurring: false,
  recurring_frequency: 'monthly',
};

export default function TransactionForm({ categories, onSubmit, editData, onCancelEdit }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        type: editData.type,
        description: editData.description,
        amount: editData.amount,
        category_id: editData.category_id,
        date: editData.date,
        is_recurring: editData.is_recurring,
        recurring_frequency: editData.recurring_frequency || 'monthly',
      });
    } else {
      setForm(EMPTY);
    }
  }, [editData]);

  const handle = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.description || !form.amount || !form.category_id || !form.date) {
      return setError('All fields are required');
    }
    setSaving(true);
    try {
      await onSubmit(form);
      setForm(EMPTY);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3 className="form-title">{editData ? 'Edit Transaction' : 'Add Transaction'}</h3>
      {error && <p className="form-error">{error}</p>}
      <div className="form-row">
        <div className="form-group">
          <label>Type</label>
          <select className="input" name="type" value={form.type} onChange={handle}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div className="form-group">
          <label>Category</label>
          <select className="input" name="category_id" value={form.category_id} onChange={handle} required>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Description</label>
        <input className="input" name="description" value={form.description} onChange={handle} placeholder="e.g. Grocery shopping" required />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Amount ($)</label>
          <input className="input" type="number" name="amount" value={form.amount} onChange={handle} min="0.01" step="0.01" required />
        </div>
        <div className="form-group">
          <label>Date</label>
          <input className="input" type="date" name="date" value={form.date} onChange={handle} required />
        </div>
      </div>
      <div className="form-group form-check">
        <label>
          <input type="checkbox" name="is_recurring" checked={form.is_recurring} onChange={handle} />
          <span>Recurring transaction</span>
        </label>
      </div>
      {form.is_recurring && (
        <div className="form-group">
          <label>Frequency</label>
          <select className="input" name="recurring_frequency" value={form.recurring_frequency} onChange={handle}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
      )}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editData ? 'Update' : 'Add Transaction'}
        </button>
        {editData && (
          <button className="btn btn-secondary" type="button" onClick={onCancelEdit}>Cancel</button>
        )}
      </div>
    </form>
  );
}
