const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { HttpError } = require('./errorHandler');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  return secret;
}

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim();
}

async function loadUserFromToken(token) {
  const payload = jwt.verify(token, getJwtSecret());
  const { rows } = await query(
    'select id, first_name, last_name, email, phone, role, created_at, updated_at from users where id = $1',
    [payload.sub]
  );
  return rows[0] || null;
}

async function authenticate(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new HttpError(401, 'Authentification requise.');
    }
    const user = await loadUserFromToken(token);
    if (!user) {
      throw new HttpError(401, 'Session invalide ou expirée.');
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new HttpError(401, 'Session invalide ou expirée.'));
    }
    next(err);
  }
}

async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (token) {
      const user = await loadUserFromToken(token);
      if (user) req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new HttpError(403, 'Accès réservé aux administrateurs.'));
  }
  next();
}

module.exports = {
  getJwtSecret,
  authenticate,
  optionalAuth,
  requireAdmin,
};
