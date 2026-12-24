const { query } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');

exports.getReviews = async (req, res) => {
  const showAll = req.query.all === 'true' && req.user?.role === 'admin';
  const where = showAll ? '' : `where status = 'approved'`;
  const { rows } = await query(
    `select * from reviews ${where} order by created_at desc limit 50`
  );
  res.json(rows);
};

exports.createReview = async (req, res) => {
  const { author_name, service_label, rating, comment } = req.body || {};
  const numericRating = Number(rating);

  if (!author_name?.trim() || !service_label?.trim() || !comment?.trim()) {
    throw new HttpError(400, 'Veuillez remplir tous les champs de l\'avis.');
  }
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new HttpError(400, 'La note doit être comprise entre 1 et 5.');
  }

  const { rows } = await query(
    `insert into reviews (user_id, author_name, service_label, rating, comment, status)
     values ($1, $2, $3, $4, $5, 'approved')
     returning *`,
    [req.user.id, author_name.trim(), service_label.trim(), numericRating, comment.trim()]
  );

  res.status(201).json(rows[0]);
};

exports.updateReviewStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    throw new HttpError(400, 'Statut invalide.');
  }

  const { rows } = await query(
    'update reviews set status = $1 where id = $2 returning *',
    [status, id]
  );
  if (rows.length === 0) {
    throw new HttpError(404, 'Avis introuvable.');
  }
  res.json(rows[0]);
};

exports.deleteReview = async (req, res) => {
  const { id } = req.params;
  const existing = await query('select user_id from reviews where id = $1', [id]);
  if (existing.rowCount === 0) {
    throw new HttpError(404, 'Avis introuvable.');
  }
  if (req.user.role !== 'admin' && existing.rows[0].user_id !== req.user.id) {
    throw new HttpError(403, 'Vous n\'êtes pas autorisé à supprimer cet avis.');
  }

  await query('delete from reviews where id = $1', [id]);
  res.json({ message: 'Avis supprimé avec succès.' });
};
