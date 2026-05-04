const router = require('express').Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', async (req, res) => {
  const { from, to, category_id, type, search } = req.query;
  try {
    let query = knex('transactions as t')
      .join('categories as c', 't.category_id', 'c.id')
      .where('t.user_id', req.user.id)
      .select('t.*', 'c.name as category_name', 'c.color as category_color')
      .orderBy('t.date', 'desc')
      .orderBy('t.created_at', 'desc');

    if (from) query = query.where('t.date', '>=', from);
    if (to) query = query.where('t.date', '<=', to);
    if (category_id) query = query.where('t.category_id', category_id);
    if (type) query = query.where('t.type', type);
    if (search) {
      const term = `%${search}%`;
      query = query.where((b) => b.whereILike('t.description', term).orWhereILike('c.name', term));
    }

    const rows = await query;
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

router.post('/', async (req, res) => {
  const { type, description, amount, category_id, date, is_recurring, recurring_frequency } = req.body;
  if (!type || !description || !amount || !category_id || !date)
    return res.status(400).json({ error: 'type, description, amount, category_id and date are required' });
  if (!['income', 'expense'].includes(type))
    return res.status(400).json({ error: 'type must be income or expense' });
  if (parseFloat(amount) <= 0)
    return res.status(400).json({ error: 'amount must be positive' });

  try {
    const [tx] = await knex('transactions')
      .insert({
        user_id: req.user.id,
        type,
        description,
        amount: parseFloat(amount),
        category_id,
        date,
        is_recurring: !!is_recurring,
        recurring_frequency: is_recurring ? recurring_frequency || null : null,
      })
      .returning('*');
    res.status(201).json(tx);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

router.put('/:id', async (req, res) => {
  const { type, description, amount, category_id, date, is_recurring, recurring_frequency } = req.body;
  try {
    const existing = await knex('transactions').where({ id: req.params.id, user_id: req.user.id }).first();
    if (!existing) return res.status(404).json({ error: 'Transaction not found' });

    const updates = {};
    if (type) {
      if (!['income', 'expense'].includes(type)) return res.status(400).json({ error: 'Invalid type' });
      updates.type = type;
    }
    if (description) updates.description = description;
    if (amount) {
      if (parseFloat(amount) <= 0) return res.status(400).json({ error: 'amount must be positive' });
      updates.amount = parseFloat(amount);
    }
    if (category_id) updates.category_id = category_id;
    if (date) updates.date = date;
    if (is_recurring !== undefined) updates.is_recurring = !!is_recurring;
    updates.recurring_frequency = is_recurring ? recurring_frequency || null : null;

    const [updated] = await knex('transactions').where({ id: req.params.id }).update(updates).returning('*');
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update transaction' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await knex('transactions').where({ id: req.params.id, user_id: req.user.id }).delete();
    if (!deleted) return res.status(404).json({ error: 'Transaction not found' });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

router.get('/export/csv', async (req, res) => {
  try {
    const rows = await knex('transactions as t')
      .join('categories as c', 't.category_id', 'c.id')
      .where('t.user_id', req.user.id)
      .select('t.date', 't.type', 't.description', 't.amount', 'c.name as category', 't.is_recurring', 't.recurring_frequency')
      .orderBy('t.date', 'desc');

    const header = 'Date,Type,Description,Amount,Category,Is Recurring,Frequency\n';
    const csvRows = rows.map((r) =>
      [
        r.date,
        r.type,
        `"${r.description.replace(/"/g, '""')}"`,
        r.amount,
        r.category,
        r.is_recurring ? 'Yes' : 'No',
        r.recurring_frequency || '',
      ].join(',')
    );
    const csv = header + csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to export CSV' });
  }
});

module.exports = router;
