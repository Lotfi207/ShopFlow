const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant ou invalide' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true, role: true }
    });
    if (!user) return res.status(401).json({ error: 'Utilisateur introuvable' });
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ error: 'Token invalide' });
    if (error.name === 'TokenExpiredError') return res.status(401).json({ error: 'Token expiré, reconnecte-toi' });
    next(error);
  }
};

/**
 * Vérifie que l'utilisateur a le rôle requis
 * Usage: requireRole('ADMIN') ou requireRole('VENDOR', 'ADMIN')
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Non authentifié' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: `Accès refusé. Rôle requis: ${roles.join(' ou ')}` });
  }
  next();
};

module.exports = { authenticate, requireRole };
