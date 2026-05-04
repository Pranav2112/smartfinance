export default function FilterBar({ filters, setFilters, categories, onClear }) {
  const handle = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div className="filter-bar">
      <input
        className="input"
        type="text"
        name="search"
        placeholder="Search description or category..."
        value={filters.search}
        onChange={handle}
      />
      <select className="input" name="category_id" value={filters.category_id} onChange={handle}>
        <option value="">All Categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <select className="input" name="type" value={filters.type} onChange={handle}>
        <option value="">All Types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>
      <input className="input" type="date" name="from" value={filters.from} onChange={handle} />
      <input className="input" type="date" name="to" value={filters.to} onChange={handle} />
      <button className="btn btn-secondary" onClick={onClear}>Clear</button>
    </div>
  );
}
