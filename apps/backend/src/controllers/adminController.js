const { query } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');

exports.getStats = async (_req, res) => {
  const { rows } = await query(`
    select
      (select count(*)::int from users) as users,
      (select count(*)::int from users where role = 'admin') as admins,
      (select count(distinct user_id)::int from (
        select user_id from services where user_id is not null
        union
        select user_id from partner_teams where user_id is not null
      ) w) as workers,
      (select count(*)::int from users u where u.role = 'user'
        and not exists (select 1 from services s where s.user_id = u.id)
        and not exists (select 1 from partner_teams pt where pt.user_id = u.id)
      ) as clients,
      (select count(*)::int from services) as services,
      (select count(*)::int from candidate_applications) as applications,
      (select count(*)::int from candidate_applications where status = 'pending') as pending_applications,
      (select count(*)::int from reviews) as reviews,
      (select count(*)::int from reviews where status = 'pending') as pending_reviews,
      (select count(*)::int from emergency_tips where status = 'approved') as approved_tips,
      (select count(*)::int from emergency_tips where status = 'pending') as pending_tips,
      (select count(*)::int from partner_teams) as partner_teams,
      (select count(*)::int from training_institutions) as institutions
  `);
  res.json(rows[0]);
};

exports.getUsers = async (req, res) => {
  const { q } = req.query;
  const params = [];
  let where = '';
  if (q && q.trim()) {
    params.push(`%${q.trim()}%`);
    where = `where first_name ilike $1 or last_name ilike $1 or email ilike $1`;
  }
  const { rows } = await query(
    `select id, first_name, last_name, email, phone, role, created_at, updated_at
     from users ${where} order by created_at desc`,
    params
  );
  res.json(rows);
};

exports.updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body || {};
  if (!['user', 'admin'].includes(role)) {
    throw new HttpError(400, 'Rôle invalide (user ou admin).');
  }
  if (id === req.user.id && role !== 'admin') {
    throw new HttpError(400, 'Vous ne pouvez pas retirer votre propre rôle administrateur.');
  }

  const { rows } = await query(
    `update users set role = $1 where id = $2
     returning id, first_name, last_name, email, phone, role, created_at, updated_at`,
    [role, id]
  );
  if (rows.length === 0) {
    throw new HttpError(404, 'Utilisateur introuvable.');
  }
  res.json(rows[0]);
};

exports.deleteUser = async (req, res) => {
  const { id } = req.params;
  if (id === req.user.id) {
    throw new HttpError(400, 'Vous ne pouvez pas supprimer votre propre compte.');
  }
  const result = await query('delete from users where id = $1 returning id', [id]);
  if (result.rowCount === 0) {
    throw new HttpError(404, 'Utilisateur introuvable.');
  }
  res.json({ message: 'Utilisateur supprimé avec succès.' });
};
