exports.up = function (knex) {
  return knex.schema.createTable('transactions', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable();
    table.enu('type', ['income', 'expense']).notNullable();
    table.string('description', 255).notNullable();
    table.decimal('amount', 10, 2).notNullable();
    table.integer('category_id').unsigned().references('id').inTable('categories').onDelete('SET NULL').nullable();
    table.date('date').notNullable();
    table.boolean('is_recurring').defaultTo(false);
    table.string('recurring_frequency', 20).nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('transactions');
};
