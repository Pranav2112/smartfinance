const router = require('express').Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

router.use(auth, isAdmin);

router.get('/stats', async (req, res) => {
  try {
    const [{ count: totalUsers }] = await knex('users').count('id as count');
    const [{ count: totalTransactions }] = await knex('transactions').count('id as count');
    const [incomeRow] = await knex('transactions').where({ type: 'income' }).sum('amount as total');
    const [expenseRow] = await knex('transactions').where({ type: 'expense' }).sum('amount as total');

    res.json({
      totalUsers: parseInt(totalUsers),
      totalTransactions: parseInt(totalTransactions),
      totalIncome: parseFloat(incomeRow.total) || 0,
      totalExpenses: parseFloat(expenseRow.total) || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await knex('users').select('id', 'name', 'email', 'is_admin', 'created_at').orderBy('created_at', 'desc');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/category-breakdown', async (req, res) => {
  try {
    const rows = await knex('transactions as t')
      .join('categories as c', 't.category_id', 'c.id')
      .where('t.type', 'expense')
      .groupBy('c.id', 'c.name', 'c.color')
      .select(
        'c.id as category_id',
        'c.name as category_name',
        'c.color as category_color',
        knex.raw('SUM(t.amount) as total_amount'),
        knex.raw('COUNT(t.id) as transaction_count'),
        knex.raw('AVG(t.amount) as avg_per_transaction')
      )
      .orderBy('total_amount', 'desc');

    res.json(
      rows.map((r) => ({
        ...r,
        total_amount: parseFloat(r.total_amount),
        transaction_count: parseInt(r.transaction_count),
        avg_per_transaction: parseFloat(r.avg_per_transaction).toFixed(2),
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch category breakdown' });
  }
});

module.exports = router;
