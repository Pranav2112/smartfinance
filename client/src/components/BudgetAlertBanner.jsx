import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function BudgetAlertBanner() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    api.get('/budgets/status')
      .then((res) => {
        const triggered = res.data.filter((b) => b.percentage >= 80);
        setAlerts(triggered);
      })
      .catch(() => {});
  }, []);

  if (!alerts.length) return null;

  return (
    <div className="alert-banner-container">
      {alerts.map((b) => (
        <div
          key={b.id}
          className={`alert-banner ${b.percentage >= 100 ? 'alert-danger' : 'alert-warning'}`}
        >
          <span className="alert-icon">{b.percentage >= 100 ? '🔴' : '🟡'}</span>
          <span>
            <strong>{b.category_name}</strong>:{' '}
            {b.percentage >= 100
              ? `Budget exceeded! Spent $${parseFloat(b.spent).toFixed(2)} of $${parseFloat(b.monthly_limit).toFixed(2)}`
              : `${b.percentage}% of budget used — $${parseFloat(b.spent).toFixed(2)} of $${parseFloat(b.monthly_limit).toFixed(2)}`}
          </span>
        </div>
      ))}
    </div>
  );
}
