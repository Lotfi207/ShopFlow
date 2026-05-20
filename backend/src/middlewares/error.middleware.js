/**
 * Gestionnaire d'erreurs global Express — toujours en dernier dans le pipeline
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Erreur:', err.message);

  // Erreurs Prisma
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Cette valeur existe déjà', field: err.meta?.target });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Ressource introuvable' });
  }

  // Erreurs de validation Zod
  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Données invalides',
      details: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Erreur serveur interne',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * Wrapper async pour éviter les try/catch répétitifs
 * Usage: router.get('/', catchAsync(async (req, res) => { ... }))
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { errorHandler, catchAsync };
