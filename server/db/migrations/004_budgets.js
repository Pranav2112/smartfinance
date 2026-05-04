exports.up = function (knex) {
  return knex.schema.createTable('budgets', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable();
    table.integer('category_id').unsigned().references('id').inTable('categories').onDelete('CASCADE').notNullable();
    table.decimal('monthly_limit', 10, 2).notNullable();
    table.string('month', 7).notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.unique(['user_id', 'category_id', 'month']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('budgets');
};
