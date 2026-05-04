exports.up = function (knex) {
  return knex.schema.createTable('savings_goals', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable();
    table.string('name', 100).notNullable();
    table.decimal('target_amount', 10, 2).notNullable();
    table.decimal('saved_amount', 10, 2).defaultTo(0);
    table.date('deadline').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('savings_goals');
};
