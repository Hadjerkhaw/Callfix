const { query } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');

const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

function inferCvMime(file) {
  if (file.mimetype && file.mimetype !== 'application/octet-stream') return file.mimetype;
  const ext = (file.originalname || '').split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'doc') return 'application/msword';
  if (ext === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  return file.mimetype || '';
}

exports.uploadPublicImage = async (req, res) => {
  const file = req.file;
  if (!file) {
    throw new HttpError(400, 'Aucune image sélectionnée.');
  }
  if (!file.mimetype.startsWith('image/')) {
    throw new HttpError(400, 'Seuls les fichiers image sont autorisés.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new HttpError(400, 'L\'image ne doit pas dépasser 2 Mo.');
  }

  const { rows } = await query(
    `insert into files (owner_id, bucket, filename, mime_type, size_bytes, data)
     values ($1, 'public-images', $2, $3, $4, $5)
     returning id, filename, mime_type, size_bytes, created_at`,
    [req.user.id, file.originalname, file.mimetype, file.size, file.buffer]
  );

  const created = rows[0];
  res.status(201).json({
    id: created.id,
    url: `/api/files/public/${created.id}`,
    filename: created.filename,
  });
};

exports.getPublicImage = async (req, res) => {
  const { id } = req.params;
  const { rows } = await query(
    `select filename, mime_type, data from files where id = $1 and bucket = 'public-images'`,
    [id]
  );
  if (rows.length === 0) {
    throw new HttpError(404, 'Image introuvable.');
  }
  res.setHeader('Content-Type', rows[0].mime_type);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(rows[0].data);
};

exports.uploadCv = async (req, res) => {
  const file = req.file;
  if (!file) {
    throw new HttpError(400, 'Aucun fichier CV sélectionné.');
  }
  const mime = inferCvMime(file);
  if (!mime.startsWith('image/') && !ALLOWED_CV_MIMES.has(mime)) {
    throw new HttpError(400, 'Format non supporté. Utilisez PDF, DOC, DOCX ou une image.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new HttpError(400, 'Le CV ne doit pas dépasser 5 Mo.');
  }

  const { rows } = await query(
    `insert into files (owner_id, bucket, filename, mime_type, size_bytes, data)
     values ($1, 'private-cvs', $2, $3, $4, $5)
     returning id, filename, mime_type, size_bytes, created_at`,
    [req.user?.id || null, file.originalname, mime, file.size, file.buffer]
  );

  res.status(201).json({
    id: rows[0].id,
    filename: rows[0].filename,
  });
};

exports.getPrivateCv = async (req, res) => {
  const { id } = req.params;
  const { rows } = await query(
    `select owner_id, filename, mime_type, data from files where id = $1 and bucket = 'private-cvs'`,
    [id]
  );
  if (rows.length === 0) {
    throw new HttpError(404, 'CV introuvable.');
  }

  const file = rows[0];
  const isOwner = file.owner_id && file.owner_id === req.user.id;
  if (req.user.role !== 'admin' && !isOwner) {
    throw new HttpError(403, 'Accès non autorisé à ce CV.');
  }

  res.setHeader('Content-Type', file.mime_type);
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.filename)}"`);
  res.send(file.data);
};
