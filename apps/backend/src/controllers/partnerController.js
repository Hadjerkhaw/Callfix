const { query } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');

exports.getTeams = async (_req, res) => {
  const { rows } = await query('select * from partner_teams order by created_at desc');
  res.json(rows);
};

exports.createTeam = async (req, res) => {
  const { title, services, roles, contact_phone, contact_email, image_file_id, image_url } = req.body || {};
  if (!title?.trim() || !Array.isArray(services) || services.length === 0 || !Array.isArray(roles) || roles.length === 0 || !contact_phone?.trim() || !contact_email?.trim()) {
    throw new HttpError(400, 'Veuillez remplir tous les champs requis pour l\'équipe.');
  }

  const resolvedUrl = image_file_id ? `/api/files/public/${image_file_id}` : (image_url || null);

  const { rows } = await query(
    `insert into partner_teams (user_id, title, image_file_id, image_url, services, roles, contact_phone, contact_email)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning *`,
    [
      req.user.id,
      title.trim(),
      image_file_id || null,
      resolvedUrl,
      services.map((s) => String(s).trim()).filter(Boolean),
      roles.map((r) => String(r).trim()).filter(Boolean),
      contact_phone.trim(),
      contact_email.trim(),
    ]
  );

  res.status(201).json(rows[0]);
};

exports.deleteTeam = async (req, res) => {
  const { id } = req.params;
  const existing = await query('select user_id, image_file_id from partner_teams where id = $1', [id]);
  if (existing.rowCount === 0) {
    throw new HttpError(404, 'Équipe introuvable.');
  }
  const team = existing.rows[0];
  if (req.user.role !== 'admin' && team.user_id !== req.user.id) {
    throw new HttpError(403, 'Vous n\'êtes pas autorisé à supprimer cette équipe.');
  }

  await query('delete from partner_teams where id = $1', [id]);
  if (team.image_file_id) {
    await query('delete from files where id = $1', [team.image_file_id]).catch(() => {});
  }
  res.json({ message: 'Équipe supprimée avec succès.' });
};

exports.getInstitutions = async (_req, res) => {
  const { rows } = await query('select * from training_institutions order by created_at asc');
  res.json(rows);
};

exports.createInstitution = async (req, res) => {
  const { name, location, specialties, phone_numbers, description, website } = req.body || {};
  if (!name?.trim() || !location?.trim()) {
    throw new HttpError(400, 'Le nom et la localisation sont obligatoires.');
  }

  const { rows } = await query(
    `insert into training_institutions (name, location, specialties, phone_numbers, description, website)
     values ($1, $2, $3, $4, $5, $6)
     returning *`,
    [
      name.trim(),
      location.trim(),
      Array.isArray(specialties) ? specialties.map((s) => String(s).trim()).filter(Boolean) : [],
      Array.isArray(phone_numbers) ? phone_numbers.map((p) => String(p).trim()).filter(Boolean) : [],
      description?.trim() || null,
      website?.trim() || null,
    ]
  );

  res.status(201).json(rows[0]);
};

exports.deleteInstitution = async (req, res) => {
  const { id } = req.params;
  const result = await query('delete from training_institutions where id = $1 returning id', [id]);
  if (result.rowCount === 0) {
    throw new HttpError(404, 'Établissement introuvable.');
  }
  res.json({ message: 'Établissement supprimé avec succès.' });
};
