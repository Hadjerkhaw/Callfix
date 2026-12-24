const { query } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');

const VALID_DIFFICULTIES = new Set(['Facile', 'Modéré', 'Difficile', 'Critique']);

exports.getTips = async (req, res) => {
  const showAll = req.query.all === 'true' && req.user?.role === 'admin';
  const where = showAll ? '' : `where status = 'approved'`;
  const { rows } = await query(
    `select * from emergency_tips ${where} order by created_at desc`
  );
  res.json(rows);
};

exports.createTip = async (req, res) => {
  const { title, description, time_required, difficulty, steps, materials, warnings, submitter_email } = req.body || {};

  if (!title?.trim() || !description?.trim() || !time_required?.trim() || !VALID_DIFFICULTIES.has(difficulty)) {
    throw new HttpError(400, 'Veuillez remplir tous les champs obligatoires du conseil.');
  }

  const slugBase = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${slugBase || 'conseil'}-${Date.now()}`;

  const { rows } = await query(
    `insert into emergency_tips (
      user_id, title, slug, description, icon_symbol, icon_class,
      time_required, difficulty, steps, materials, warnings,
      submitter_email, is_user_submitted, status
    )
    values ($1, $2, $3, $4, '⚠️', 'warning', $5, $6, $7, $8, $9, $10, true, 'pending')
    returning *`,
    [
      req.user?.id || null,
      title.trim(),
      slug,
      description.trim(),
      time_required.trim(),
      difficulty,
      Array.isArray(steps) ? steps.map((s) => String(s).trim()).filter(Boolean) : [],
      Array.isArray(materials) ? materials.map((m) => String(m).trim()).filter(Boolean) : [],
      Array.isArray(warnings) ? warnings.map((w) => String(w).trim()).filter(Boolean) : [],
      submitter_email?.trim() || null,
    ]
  );

  res.status(201).json(rows[0]);
};

exports.updateTip = async (req, res) => {
  const { id } = req.params;
  const existing = await query('select * from emergency_tips where id = $1', [id]);
  if (existing.rowCount === 0) {
    throw new HttpError(404, 'Conseil introuvable.');
  }

  const current = existing.rows[0];
  const { title, description, time_required, difficulty, steps, materials, warnings, status } = req.body || {};

  const nextStatus = status || current.status;
  if (!['pending', 'approved', 'rejected'].includes(nextStatus)) {
    throw new HttpError(400, 'Statut invalide.');
  }
  const nextDifficulty = difficulty || current.difficulty;
  if (!VALID_DIFFICULTIES.has(nextDifficulty)) {
    throw new HttpError(400, 'Difficulté invalide.');
  }

  const { rows } = await query(
    `update emergency_tips
     set title = $1, description = $2, time_required = $3, difficulty = $4,
         steps = $5, materials = $6, warnings = $7, status = $8,
         reviewed_by = $9, reviewed_at = now()
     where id = $10
     returning *`,
    [
      title?.trim() || current.title,
      description?.trim() || current.description,
      time_required?.trim() || current.time_required,
      nextDifficulty,
      Array.isArray(steps) ? steps.map((s) => String(s).trim()).filter(Boolean) : current.steps,
      Array.isArray(materials) ? materials.map((m) => String(m).trim()).filter(Boolean) : current.materials,
      Array.isArray(warnings) ? warnings.map((w) => String(w).trim()).filter(Boolean) : current.warnings,
      nextStatus,
      req.user.id,
      id,
    ]
  );

  res.json(rows[0]);
};

exports.deleteTip = async (req, res) => {
  const { id } = req.params;
  const result = await query('delete from emergency_tips where id = $1 returning id', [id]);
  if (result.rowCount === 0) {
    throw new HttpError(404, 'Conseil introuvable.');
  }
  res.json({ message: 'Conseil supprimé avec succès.' });
};
