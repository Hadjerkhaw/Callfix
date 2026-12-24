const { query } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');

const VALID_CATEGORIES = new Set(['Maison', 'Personnel', 'Famille']);

exports.getAllServices = async (req, res) => {
  const { category, q } = req.query;
  const conditions = [];
  const params = [];

  if (category && category !== 'Tous') {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }
  if (q && q.trim()) {
    params.push(`%${q.trim()}%`);
    conditions.push(`(title ilike $${params.length} or short_description ilike $${params.length} or full_description ilike $${params.length})`);
  }

  const where = conditions.length ? `where ${conditions.join(' and ')}` : '';
  const { rows } = await query(
    `select id, user_id, title, category, short_description, full_description, provider_phone, image_file_id, image_url, created_at, updated_at
     from services
     ${where}
     order by created_at desc`,
    params
  );
  res.json(rows);
};

exports.createService = async (req, res) => {
  const { title, category, short_description, full_description, provider_phone, image_file_id, image_url } = req.body || {};

  if (!title?.trim() || !short_description?.trim() || !full_description?.trim()) {
    throw new HttpError(400, 'Le titre et les descriptions sont obligatoires.');
  }
  if (!VALID_CATEGORIES.has(category)) {
    throw new HttpError(400, 'Catégorie invalide (Maison, Personnel ou Famille).');
  }

  const resolvedUrl = image_file_id ? `/api/files/public/${image_file_id}` : (image_url || null);

  const { rows } = await query(
    `insert into services (user_id, title, category, short_description, full_description, provider_phone, image_file_id, image_url)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning *`,
    [
      req.user.id,
      title.trim(),
      category,
      short_description.trim(),
      full_description.trim(),
      provider_phone?.trim() || null,
      image_file_id || null,
      resolvedUrl,
    ]
  );

  res.status(201).json(rows[0]);
};

exports.updateService = async (req, res) => {
  const { id } = req.params;
  const existing = await query('select * from services where id = $1', [id]);
  if (existing.rowCount === 0) {
    throw new HttpError(404, 'Service introuvable.');
  }
  const service = existing.rows[0];
  if (req.user.role !== 'admin' && service.user_id !== req.user.id) {
    throw new HttpError(403, 'Vous n\'êtes pas autorisé à modifier ce service.');
  }

  const { title, category, short_description, full_description, provider_phone, image_file_id, image_url } = req.body || {};
  if (!title?.trim() || !short_description?.trim() || !full_description?.trim()) {
    throw new HttpError(400, 'Le titre et les descriptions sont obligatoires.');
  }
  if (!VALID_CATEGORIES.has(category)) {
    throw new HttpError(400, 'Catégorie invalide.');
  }

  const nextImageFileId = image_file_id || service.image_file_id;
  const nextImageUrl = image_file_id
    ? `/api/files/public/${image_file_id}`
    : (image_url !== undefined ? image_url : service.image_url);

  const { rows } = await query(
    `update services
     set title = $1, category = $2, short_description = $3, full_description = $4,
         provider_phone = $5, image_file_id = $6, image_url = $7
     where id = $8
     returning *`,
    [
      title.trim(),
      category,
      short_description.trim(),
      full_description.trim(),
      provider_phone?.trim() || null,
      nextImageFileId,
      nextImageUrl,
      id,
    ]
  );

  res.json(rows[0]);
};

exports.deleteService = async (req, res) => {
  const { id } = req.params;
  const existing = await query('select user_id, image_file_id from services where id = $1', [id]);
  if (existing.rowCount === 0) {
    throw new HttpError(404, 'Service introuvable.');
  }
  const service = existing.rows[0];
  if (req.user.role !== 'admin' && service.user_id !== req.user.id) {
    throw new HttpError(403, 'Vous n\'êtes pas autorisé à supprimer ce service.');
  }

  await query('delete from services where id = $1', [id]);
  if (service.image_file_id) {
    await query('delete from files where id = $1', [service.image_file_id]).catch(() => {});
  }
  res.json({ message: 'Service supprimé avec succès.' });
};
