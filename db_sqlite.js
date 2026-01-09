const Database = require('better-sqlite3');

// Crea (o abre) el archivo de base de datos
const db = new Database('database.sqlite');

// Creamos la tabla de usuarios si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

module.exports = db;