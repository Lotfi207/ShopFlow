const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');
const { catchAsync } = require('../middlewares/error.middleware');

const prisma = new PrismaClient();

// ── Schémas de validation ─────────────────────────────────────────────────

const registerSchema = z.object({
  name: z.string().min(2, 'Le nom doit faire au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Mot de passe: 8 caractères minimum'),
  role: z.enum(['BUYER', 'VENDOR']).optional().default('BUYER')
});

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis')
});

// ── Helpers ───────────────────────────────────────────────────────────────

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const safeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

// ── Controllers ───────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Crée un nouveau compte utilisateur
 */
const register = catchAsync(async (req, res) => {
  const data = registerSchema.parse(req.body);

  // Vérifier si l'email existe déjà
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return res.status(409).json({ error: 'Cet email est déjà utilisé' });
  }

  // Hasher le mot de passe (coût 12 = bon équilibre sécurité/perf)
  const hashedPassword = await bcrypt.hash(data.password, 12);

  // Créer l'utilisateur
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role
    }
  });

  // Si c'est un vendeur, créer son profil vendeur
  if (data.role === 'VENDOR') {
    await prisma.vendor.create({
      data: {
        userId: user.id,
        shopName: `La boutique de ${data.name}`
      }
    });
  }

  const token = generateToken(user.id);

  res.status(201).json({
    message: 'Compte créé avec succès',
    token,
    user: safeUser(user)
  });
});

/**
 * POST /api/auth/login
 * Connexion avec email + mot de passe
 */
const login = catchAsync(async (req, res) => {
  const data = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    // Message volontairement vague pour éviter l'énumération d'emails
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  }

  const isValid = await bcrypt.compare(data.password, user.password);
  if (!isValid) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  }

  const token = generateToken(user.id);

  res.json({
    message: 'Connexion réussie',
    token,
    user: safeUser(user)
  });
});

/**
 * GET /api/auth/me
 * Retourne l'utilisateur connecté (nécessite authenticate middleware)
 */
const me = catchAsync(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      vendor: {
        select: { id: true, shopName: true, logoUrl: true, isVerified: true }
      }
    }
  });

  res.json({ user: safeUser(user), vendor: user.vendor });
});

module.exports = { register, login, me };
