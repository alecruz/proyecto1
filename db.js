// db.js (versión PostgreSQL)

const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

// En Railway suele hacer falta SSL (según la config):
const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

// Creamos la tabla de usuarios si no existe
async function initDb() {
  const query = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL
    );
  `;

  await pool.query(query);
}

// Llamamos a initDb al iniciar
initDb()
  .then(() => console.log('Tabla users verificada/creada'))
  .catch(err => console.error('Error inicializando la BD', err));

module.exports = {
  pool
};
