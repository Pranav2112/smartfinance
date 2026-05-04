const router = require('express').Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  try {
    const budgets = await knex('budgets as b')
      .join('categories as c', 'b.category_id', 'c.id')
      .where({ 'b.user_id': req.user.id, 'b.month': month })
      .select('b.*', 'c.name as category_name', 'c.color as category_color');
    res.json(budgets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch budgets' });
  }
});

router.get('/status', async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const [year, mon] = month.split('-');
  const startDate = `${year}-${mon}-01`;
  const endDate = new Date(parseInt(year), parseInt(mon), 0).toISOString().slice(0, 10);

  try {
    const budgets = await knex('budgets as b')
      .join('categories as c', 'b.category_id', 'c.id')
      .where({ 'b.user_id': req.user.id, 'b.month': month })
      .select('b.*', 'c.name as category_name', 'c.color as category_color');

    const spentRows = await knex('transactions')
      .where({ user_id: req.user.id, type: 'expense' })
      .whereBetween('date', [startDate, endDate])
      .groupBy('category_id')
      .select('category_id', knex.raw('SUM(amount) as spent'));

    const spentMap = {};
    spentRows.forEach((r) => { spentMap[r.category_id] = parseFloat(r.spent); });

    const result = budgets.map((b) => {
      const spent = spentMap[b.category_id] || 0;
      const limit = parseFloat(b.monthly_limit);
      return {
        ...b,
        spent,
        percentage: limit > 0 ? Math.round((spent / limit) * 100) : 0,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch budget status' });
  }
});

router.post('/', async (req, res) => {
  const { category_id, monthly_limit, month } = req.body;
  if (!category_id || !monthly_limit || !month)
    return res.status(400).json({ error: 'category_id, monthly_limit and month are required' });
  if (parseFloat(monthly_limit) <= 0)
    return res.status(400).json({ error: 'monthly_limit must be positive' });

  try {
    const existing = await knex('budgets').where({ user_id: req.user.id, category_id, month }).first();
    if (existing) {
      const [updated] = await knex('budgets')
        .where({ id: existing.id })
        .update({ monthly_limit: parseFloat(monthly_limit) })
        .returning('*');
      return res.json(updated);
    }
    const [created] = await knex('budgets')
      .insert({ user_id: req.user.id, category_id, monthly_limit: parseFloat(monthly_limit), month })
      .returning('*');
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save budget' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await knex('budgets').where({ id: req.params.id, user_id: req.user.id }).delete();
    if (!deleted) return res.status(404).json({ error: 'Budget not found' });
    res.json({ message: 'Budget deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete budget' });
  }
});

module.exports = router;
