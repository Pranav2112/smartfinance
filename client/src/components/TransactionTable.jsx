const fmtDate = (d) => (d ? String(d).slice(0, 10) : '—');

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  if (!transactions.length) {
    return <p className="empty-state">No transactions found.</p>;
  }

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Recurring</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td>{fmtDate(tx.date)}</td>
              <td>{tx.description}</td>
              <td>
                <span className="category-chip" style={{ background: tx.category_color + '22', color: tx.category_color }}>
                  {tx.category_name}
                </span>
              </td>
              <td>
                <span className={`type-badge type-${tx.type}`}>{tx.type}</span>
              </td>
              <td className={`amount ${tx.type}`}>
                {tx.type === 'income' ? '+' : '-'}${parseFloat(tx.amount).toFixed(2)}
              </td>
              <td>{tx.is_recurring ? `✓ ${tx.recurring_frequency || ''}` : '—'}</td>
              <td className="action-cell">
                <button className="btn btn-sm btn-secondary" onClick={() => onEdit(tx)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => onDelete(tx.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
