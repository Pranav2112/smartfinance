const router = require('express').Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const categories = await knex('categories')
      .where(function () {
        this.whereNull('user_id').orWhere('user_id', req.user.id);
      })
      .orderBy('name');
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

router.post('/', async (req, res) => {
  const { name, color } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  try {
    const [category] = await knex('categories')
      .insert({ name, user_id: req.user.id, color: color || '#888780' })
      .returning('*');
    res.status(201).json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

module.exports = router;
