// server.js
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db');
const jwt = require('jsonwebtoken');  
const authMiddleware = require('./authMiddleware'); 

const app = express();
const PORT = 3000;

// En producción esto debería ir en una variable de entorno
const JWT_SECRET = 'una_clave_secreta_bien_larga_y_rara';

// Middleware para JSON
app.use(express.json());

// Servir archivos estáticos (frontend)
app.use(express.static('public'));

// ---------- Helpers de BD ----------
function createUser(email, passwordPlain) {
  const passwordHash = bcrypt.hashSync(passwordPlain, 10);
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO users (email, password_hash, created_at)
    VALUES (?, ?, ?)
  `);
  stmt.run(email, passwordHash, createdAt);
}

function findUserByEmail(email) {
  const stmt = db.prepare(`
    SELECT * FROM users WHERE email = ?
  `);
  return stmt.get(email);
}

// ---------- Rutas de autenticación ----------

// Solo para pruebas iniciales: crear usuario
app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y password son obligatorios' });
  }

  try {
    // Verificar si ya existe
    const existing = findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'El usuario ya existe' });
    }

    createUser(email, password);
    return res.status(201).json({ message: 'Usuario registrado correctamente' });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y password son obligatorios' });
  }

  const user = findUserByEmail(email);

  if (!user) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  const passwordIsValid = bcrypt.compareSync(password, user.password_hash);

  if (!passwordIsValid) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  // 👇 AQUÍ CREAMOS EL TOKEN
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email
    },
    JWT_SECRET,
    {
      expiresIn: '1h' // el token vence en 1 hora
    }
  );

  return res.json({
    message: 'Login exitoso',
    token
  });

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
