class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function errorHandler(err, _req, res, _next) {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Le fichier dépasse la taille maximale autorisée.' });
  }
  const status = err.status || 500;
  const message = status >= 500 ? (err.publicMessage || 'Erreur interne du serveur.') : err.message;
  if (status >= 500) {
    console.error('[CALLFIX API Error]', err);
  }
  return res.status(status).json({ error: message });
}

module.exports = { HttpError, asyncHandler, errorHandler };
