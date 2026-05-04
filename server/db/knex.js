require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const knex = require('knex')({
  client: 'pg',
  connection: process.env.DATABASE_URL,
  pool: { min: 2, max: 10 },
});

module.exports = knex;
