const bcrypt = require('bcrypt');

exports.seed = async function (knex) {
  const existingUsers = await knex('users').count('id as count').first();
  if (parseInt(existingUsers.count) > 0) return;

  const passwordHash = await bcrypt.hash('demo123', 10);
  const [demoUser] = await knex('users')
    .insert({ name: 'Pranav Auti', email: 'demo@smartfinance.com', password_hash: passwordHash, is_admin: true })
    .returning('*');

  const categories = await knex('categories')
    .insert([
      { name: 'Food', user_id: null, color: '#378ADD' },
      { name: 'Transport', user_id: null, color: '#1D9E75' },
      { name: 'Housing', user_id: null, color: '#7F77DD' },
      { name: 'Health', user_id: null, color: '#D85A30' },
      { name: 'Entertainment', user_id: null, color: '#D4537E' },
      { name: 'Shopping', user_id: null, color: '#BA7517' },
      { name: 'Savings', user_id: null, color: '#639922' },
      { name: 'Other', user_id: null, color: '#888780' },
    ])
    .returning('*');

  const catMap = {};
  categories.forEach((c) => { catMap[c.name] = c.id; });

  const today = new Date();
  const m = (offset) => {
    const d = new Date(today);
    d.setMonth(d.getMonth() + offset);
    return d.toISOString().slice(0, 10);
  };

  await knex('transactions').insert([
    { user_id: demoUser.id, type: 'income', description: 'Monthly Salary', amount: 5000.00, category_id: catMap['Other'], date: m(-2), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'income', description: 'Freelance Project', amount: 1200.00, category_id: catMap['Other'], date: m(-2) },
    { user_id: demoUser.id, type: 'expense', description: 'Rent', amount: 1400.00, category_id: catMap['Housing'], date: m(-2), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Groceries', amount: 320.50, category_id: catMap['Food'], date: m(-2) },
    { user_id: demoUser.id, type: 'expense', description: 'Gym Membership', amount: 45.00, category_id: catMap['Health'], date: m(-2), is_recurring: true, recurring_frequency: 'monthly' },

    { user_id: demoUser.id, type: 'income', description: 'Monthly Salary', amount: 5000.00, category_id: catMap['Other'], date: m(-1), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Rent', amount: 1400.00, category_id: catMap['Housing'], date: m(-1), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Restaurant Dinner', amount: 87.20, category_id: catMap['Food'], date: m(-1) },
    { user_id: demoUser.id, type: 'expense', description: 'Metro Pass', amount: 65.00, category_id: catMap['Transport'], date: m(-1), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Netflix', amount: 15.99, category_id: catMap['Entertainment'], date: m(-1), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Clothing', amount: 210.00, category_id: catMap['Shopping'], date: m(-1) },
    { user_id: demoUser.id, type: 'expense', description: 'Doctor Visit', amount: 120.00, category_id: catMap['Health'], date: m(-1) },

    { user_id: demoUser.id, type: 'income', description: 'Monthly Salary', amount: 5000.00, category_id: catMap['Other'], date: m(0), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'income', description: 'Side Project Income', amount: 800.00, category_id: catMap['Other'], date: m(0) },
    { user_id: demoUser.id, type: 'expense', description: 'Rent', amount: 1400.00, category_id: catMap['Housing'], date: m(0), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Groceries', amount: 295.75, category_id: catMap['Food'], date: m(0) },
    { user_id: demoUser.id, type: 'expense', description: 'Uber Rides', amount: 54.50, category_id: catMap['Transport'], date: m(0) },
    { user_id: demoUser.id, type: 'expense', description: 'Coffee Shop', amount: 42.00, category_id: catMap['Food'], date: m(0) },
    { user_id: demoUser.id, type: 'expense', description: 'Gym Membership', amount: 45.00, category_id: catMap['Health'], date: m(0), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Spotify Premium', amount: 9.99, category_id: catMap['Entertainment'], date: m(0), is_recurring: true, recurring_frequency: 'monthly' },
    { user_id: demoUser.id, type: 'expense', description: 'Emergency Fund', amount: 500.00, category_id: catMap['Savings'], date: m(0) },
    { user_id: demoUser.id, type: 'expense', description: 'Electronics', amount: 349.00, category_id: catMap['Shopping'], date: m(0) },
  ]);

  const currentMonth = today.toISOString().slice(0, 7);
  await knex('budgets').insert([
    { user_id: demoUser.id, category_id: catMap['Food'], monthly_limit: 500.00, month: currentMonth },
    { user_id: demoUser.id, category_id: catMap['Transport'], monthly_limit: 150.00, month: currentMonth },
    { user_id: demoUser.id, category_id: catMap['Housing'], monthly_limit: 1500.00, month: currentMonth },
    { user_id: demoUser.id, category_id: catMap['Health'], monthly_limit: 100.00, month: currentMonth },
    { user_id: demoUser.id, category_id: catMap['Entertainment'], monthly_limit: 80.00, month: currentMonth },
    { user_id: demoUser.id, category_id: catMap['Shopping'], monthly_limit: 300.00, month: currentMonth },
  ]);

  await knex('savings_goals').insert([
    { user_id: demoUser.id, name: 'Emergency Fund', target_amount: 10000.00, saved_amount: 2500.00, deadline: new Date(today.getFullYear() + 1, 11, 31).toISOString().slice(0, 10) },
    { user_id: demoUser.id, name: 'Vacation to Japan', target_amount: 3000.00, saved_amount: 800.00, deadline: new Date(today.getFullYear(), today.getMonth() + 8, 1).toISOString().slice(0, 10) },
    { user_id: demoUser.id, name: 'New Laptop', target_amount: 1500.00, saved_amount: 1500.00, deadline: null },
  ]);
};
