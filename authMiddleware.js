// authMiddleware.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'una_clave_secreta_bien_larga_y_rara'; // 👈 debe ser EXACTAMENTE la misma

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  // Esperamos algo como: "Bearer <token>"
  if (!authHeader) {
    return res.status(401).json({ message: 'Falta header Authorization' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'Formato de token inválido' });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Guardamos los datos del usuario en la request
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Error al verificar token:', error);
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
}

module.exports = authMiddleware;
