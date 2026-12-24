const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { getJwtSecret } = require('../middleware/auth');
const { HttpError } = require('../middleware/errorHandler');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function sanitizeUser(row) {
  return {
    id: row.id,
    first_name: row.first_name,
    last_name: row.last_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

exports.register = async (req, res) => {
  const { firstName, lastName, email, password, phone } = req.body || {};
  if (!firstName?.trim() || !lastName?.trim() || !isValidEmail(email) || !password || password.length < 6) {
    throw new HttpError(400, 'Veuillez fournir un prénom, nom, email valide et un mot de passe (min. 6 caractères).');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await query('select id from users where lower(email) = $1', [normalizedEmail]);
  if (existing.rowCount > 0) {
    throw new HttpError(409, 'Un compte existe déjà avec cette adresse email.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const role = adminEmail && normalizedEmail === adminEmail ? 'admin' : 'user';

  const { rows } = await query(
    `insert into users (first_name, last_name, email, password_hash, phone, role)
     values ($1, $2, $3, $4, $5, $6)
     returning id, first_name, last_name, email, phone, role, created_at, updated_at`,
    [firstName.trim(), lastName.trim(), normalizedEmail, passwordHash, phone?.trim() || null, role]
  );

  const user = sanitizeUser(rows[0]);
  const token = signToken(user);
  res.status(201).json({ user, token });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!isValidEmail(email) || !password) {
    throw new HttpError(400, 'Veuillez saisir votre email et votre mot de passe.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const { rows } = await query(
    'select * from users where lower(email) = $1',
    [normalizedEmail]
  );

  if (rows.length === 0) {
    throw new HttpError(401, 'Email ou mot de passe incorrect.');
  }

  const userRow = rows[0];
  const valid = await bcrypt.compare(password, userRow.password_hash);
  if (!valid) {
    throw new HttpError(401, 'Email ou mot de passe incorrect.');
  }

  const user = sanitizeUser(userRow);
  const token = signToken(user);
  res.json({ user, token });
};

exports.me = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

exports.updateProfile = async (req, res) => {
  const { first_name, last_name, phone } = req.body || {};
  if (!first_name?.trim() || !last_name?.trim()) {
    throw new HttpError(400, 'Le prénom et le nom sont obligatoires.');
  }

  const { rows } = await query(
    `update users
     set first_name = $1, last_name = $2, phone = $3
     where id = $4
     returning id, first_name, last_name, email, phone, role, created_at, updated_at`,
    [first_name.trim(), last_name.trim(), phone?.trim() || null, req.user.id]
  );

  res.json({ user: sanitizeUser(rows[0]) });
};

exports.updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 6) {
    throw new HttpError(400, 'Le nouveau mot de passe doit contenir au moins 6 caractères.');
  }

  if (currentPassword) {
    const { rows } = await query('select password_hash from users where id = $1', [req.user.id]);
    const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!ok) {
      throw new HttpError(400, 'Le mot de passe actuel est incorrect.');
    }
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await query('update users set password_hash = $1 where id = $2', [newHash, req.user.id]);
  res.json({ message: 'Mot de passe mis à jour avec succès.' });
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    throw new HttpError(400, 'Veuillez saisir une adresse email valide.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const { rows } = await query('select id from users where lower(email) = $1', [normalizedEmail]);

  let devResetToken = null;
  if (rows.length > 0) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await query(
      'update users set reset_token_hash = $1, reset_token_expires_at = $2 where id = $3',
      [tokenHash, expiresAt, rows[0].id]
    );

    if (process.env.NODE_ENV !== 'production') {
      devResetToken = rawToken;
    }
  }

  res.json({
    message: 'Si un compte correspond à cet email, un lien de réinitialisation a été généré.',
    ...(devResetToken ? { devResetToken } : {}),
  });
};

exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword || newPassword.length < 6) {
    throw new HttpError(400, 'Jeton invalide ou mot de passe trop court (min. 6 caractères).');
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const { rows } = await query(
    `select id from users
     where reset_token_hash = $1 and reset_token_expires_at > now()`,
    [tokenHash]
  );

  if (rows.length === 0) {
    throw new HttpError(400, 'Le lien de réinitialisation est invalide ou a expiré.');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await query(
    `update users
     set password_hash = $1, reset_token_hash = null, reset_token_expires_at = null
     where id = $2`,
    [passwordHash, rows[0].id]
  );

  res.json({ message: 'Mot de passe réinitialisé avec succès.' });
};
