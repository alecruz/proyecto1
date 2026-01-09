// server.js
require('dotenv').config();

const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db');
const jwt = require('jsonwebtoken');  
const authMiddleware = require('./authMiddleware'); 
const { pool } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

// Middleware para JSON
app.use(express.json());

// Servir archivos estáticos (frontend)
app.use(express.static('public'));

// ---------- Helpers de BD ----------
async function createUser(email, passwordPlain) {
  const passwordHash = bcrypt.hashSync(passwordPlain, 10);
  const createdAt = new Date().toISOString();

  const query = `
    INSERT INTO users (email, password_hash, created_at)
    VALUES ($1, $2, $3)
    RETURNING id, email, created_at;
  `;

  const values = [email, passwordHash, createdAt];

  const result = await pool.query(query, values);
  return result.rows[0]; // el usuario insertado
}

async function findUserByEmail(email) {
  const query = `
    SELECT * FROM users
    WHERE email = $1
    LIMIT 1;
  `;
  const values = [email];

  const result = await pool.query(query, values);
  return result.rows[0]; // undefined si no encontró
}

// ---------- Rutas de autenticación ----------

// Solo para pruebas iniciales: crear usuario
app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y password son obligatorios' });
  }

  try {
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'El usuario ya existe' });
    }

    const newUser = await createUser(email, password);

    return res.status(201).json({
      message: 'Usuario registrado correctamente',
      user: {
        id: newUser.id,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
});


// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y password son obligatorios' });
  }

  try {
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const passwordIsValid = bcrypt.compareSync(password, user.password_hash);

    if (!passwordIsValid) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email
      },
      JWT_SECRET,
      {
        expiresIn: '1h'
      }
    );

    return res.json({
      message: 'Login exitoso',
      token
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
});


// Ruta protegida de ejemplo
app.get('/api/profile', authMiddleware, (req, res) => {
  // req.user viene del token decodificado
  res.json({
    message: 'Perfil del usuario autenticado',
    user: req.user
  });
});

// ---------- Arrancar servidor ----------
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
