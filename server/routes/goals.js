const router = require('express').Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const goals = await knex('savings_goals').where({ user_id: req.user.id }).orderBy('created_at', 'desc');
    res.json(goals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
});

router.post('/', async (req, res) => {
  const { name, target_amount, saved_amount, deadline } = req.body;
  if (!name || !target_amount)
    return res.status(400).json({ error: 'name and target_amount are required' });
  if (parseFloat(target_amount) <= 0)
    return res.status(400).json({ error: 'target_amount must be positive' });

  try {
    const [goal] = await knex('savings_goals')
      .insert({
        user_id: req.user.id,
        name,
        target_amount: parseFloat(target_amount),
        saved_amount: parseFloat(saved_amount) || 0,
        deadline: deadline || null,
      })
      .returning('*');
    res.status(201).json(goal);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create goal' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existing = await knex('savings_goals').where({ id: req.params.id, user_id: req.user.id }).first();
    if (!existing) return res.status(404).json({ error: 'Goal not found' });

    const { name, target_amount, saved_amount, deadline } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (target_amount !== undefined) {
      if (parseFloat(target_amount) <= 0) return res.status(400).json({ error: 'target_amount must be positive' });
      updates.target_amount = parseFloat(target_amount);
    }
    if (saved_amount !== undefined) updates.saved_amount = Math.max(0, parseFloat(saved_amount));
    if (deadline !== undefined) updates.deadline = deadline || null;

    const [updated] = await knex('savings_goals').where({ id: req.params.id }).update(updates).returning('*');
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update goal' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await knex('savings_goals').where({ id: req.params.id, user_id: req.user.id }).delete();
    if (!deleted) return res.status(404).json({ error: 'Goal not found' });
    res.json({ message: 'Goal deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete goal' });
  }
});

module.exports = router;
