const { Pool } = require('pg');

const pool = new Pool({
  host:     process.env.POSTGRES_HOST     || 'localhost',
  port:     parseInt(process.env.POSTGRES_PORT) || 5432,
  database: process.env.POSTGRES_DB       || 'kanban_db',
  user:     process.env.POSTGRES_USER     || 'kanban_user',
  password: process.env.POSTGRES_PASSWORD || 'kanban_secret_pass123',
});

// Test connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌  Failed to connect to PostgreSQL:', err.message);
    return;
  }
  console.log('✅  Connected to PostgreSQL database');
  release();
});

module.exports = pool;
