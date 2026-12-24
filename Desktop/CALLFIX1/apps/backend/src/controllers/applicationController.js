const { query } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');

exports.createApplication = async (req, res) => {
  const { first_name, last_name, phone, email, position, cv_file_id, cv_filename } = req.body || {};
  if (!first_name?.trim() || !last_name?.trim() || !phone?.trim() || !email?.trim() || !position?.trim()) {
    throw new HttpError(400, 'Veuillez remplir tous les champs obligatoires.');
  }

  const { rows } = await query(
    `insert into candidate_applications (user_id, first_name, last_name, phone, email, position, cv_file_id, cv_filename, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
     returning *`,
    [
      req.user?.id || null,
      first_name.trim(),
      last_name.trim(),
      phone.trim(),
      email.trim().toLowerCase(),
      position.trim(),
      cv_file_id || null,
      cv_filename || null,
    ]
  );

  res.status(201).json(rows[0]);
};

exports.getApplications = async (req, res) => {
  const { status, q } = req.query;
  const conditions = [];
  const params = [];

  if (req.user.role !== 'admin') {
    params.push(req.user.id);
    conditions.push(`user_id = $${params.length}`);
  }
  if (status && status !== 'all') {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (q && q.trim()) {
    params.push(`%${q.trim()}%`);
    conditions.push(`(first_name ilike $${params.length} or last_name ilike $${params.length} or email ilike $${params.length} or position ilike $${params.length})`);
  }

  const where = conditions.length ? `where ${conditions.join(' and ')}` : '';
  const { rows } = await query(
    `select * from candidate_applications ${where} order by created_at desc`,
    params
  );
  res.json(rows);
};

exports.updateApplicationStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!['pending', 'accepted', 'rejected'].includes(status)) {
    throw new HttpError(400, 'Statut invalide.');
  }

  const { rows } = await query(
    `update candidate_applications
     set status = $1, reviewed_by = $2, reviewed_at = now()
     where id = $3
     returning *`,
    [status, req.user.id, id]
  );

  if (rows.length === 0) {
    throw new HttpError(404, 'Candidature introuvable.');
  }
  res.json(rows[0]);
};

exports.deleteApplication = async (req, res) => {
  const { id } = req.params;
  const existing = await query('select cv_file_id from candidate_applications where id = $1', [id]);
  if (existing.rowCount === 0) {
    throw new HttpError(404, 'Candidature introuvable.');
  }

  await query('delete from candidate_applications where id = $1', [id]);
  if (existing.rows[0].cv_file_id) {
    await query('delete from files where id = $1', [existing.rows[0].cv_file_id]).catch(() => {});
  }
  res.json({ message: 'Candidature supprimée avec succès.' });
};
