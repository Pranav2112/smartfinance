exports.up = function (knex) {
  return knex.schema.createTable('categories', (table) => {
    table.increments('id').primary();
    table.string('name', 50).notNullable();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE').nullable();
    table.string('color', 7).defaultTo('#888780');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('categories');
};
