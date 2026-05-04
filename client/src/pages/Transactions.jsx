import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import TransactionForm from '../components/TransactionForm';
import TransactionTable from '../components/TransactionTable';
import FilterBar from '../components/FilterBar';

const EMPTY_FILTERS = { search: '', category_id: '', type: '', from: '', to: '' };

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editData, setEditData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category_id) params.category_id = filters.category_id;
    if (filters.type) params.type = filters.type;
    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;
    const res = await api.get('/transactions', { params });
    setTransactions(res.data);
  }, [filters]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchTransactions().finally(() => setLoading(false));
  }, [fetchTransactions]);

  const handleSubmit = async (form) => {
    if (editData) {
      await api.put(`/transactions/${editData.id}`, form);
      setEditData(null);
    } else {
      await api.post('/transactions', form);
    }
    fetchTransactions();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await api.delete(`/transactions/${id}`);
    fetchTransactions();
  };

  const handleExportCSV = async () => {
    const res = await api.get('/transactions/export/csv', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-wrapper">
      <TransactionForm
        categories={categories}
        onSubmit={handleSubmit}
        editData={editData}
        onCancelEdit={() => setEditData(null)}
      />
      <div className="card">
        <div className="section-header">
          <h3 className="section-title">All Transactions</h3>
          <button className="btn btn-secondary" onClick={handleExportCSV}>Export CSV</button>
        </div>
        <FilterBar
          filters={filters}
          setFilters={setFilters}
          categories={categories}
          onClear={() => setFilters(EMPTY_FILTERS)}
        />
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : (
          <TransactionTable transactions={transactions} onEdit={setEditData} onDelete={handleDelete} />
        )}
      </div>
    </div>
  );
}
