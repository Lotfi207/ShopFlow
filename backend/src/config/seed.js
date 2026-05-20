/**
 * Seed — données de démonstration pour ShopFlow
 * Lance avec: npm run db:seed
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Démarrage du seed...');

  // ── Catégories ─────────────────────────────────────────────────────────
  const categories = await Promise.all([
    prisma.category.upsert({ where: { slug: 'electronique' }, update: {}, create: { name: 'Électronique', slug: 'electronique' } }),
    prisma.category.upsert({ where: { slug: 'mode' }, update: {}, create: { name: 'Mode', slug: 'mode' } }),
    prisma.category.upsert({ where: { slug: 'maison' }, update: {}, create: { name: 'Maison', slug: 'maison' } }),
  ]);
  console.log('✅ Catégories créées');

  // ── Utilisateurs ────────────────────────────────────────────────────────
  const password = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@shopflow.fr' },
    update: {},
    create: { email: 'admin@shopflow.fr', name: 'Admin ShopFlow', password, role: 'ADMIN' }
  });

  const vendorUser = await prisma.user.upsert({
    where: { email: 'vendeur@shopflow.fr' },
    update: {},
    create: { email: 'vendeur@shopflow.fr', name: 'Jean Vendeur', password, role: 'VENDOR' }
  });

  const buyer = await prisma.user.upsert({
    where: { email: 'acheteur@shopflow.fr' },
    update: {},
    create: { email: 'acheteur@shopflow.fr', name: 'Marie Acheteuse', password, role: 'BUYER' }
  });

  console.log('✅ Utilisateurs créés');

  // ── Profil vendeur ──────────────────────────────────────────────────────
  const vendor = await prisma.vendor.upsert({
    where: { userId: vendorUser.id },
    update: {},
    create: {
      userId: vendorUser.id,
      shopName: 'Tech & Mode Paris',
      description: 'Les meilleurs produits tech et mode à prix juste',
      isVerified: true
    }
  });

  // ── Produits ────────────────────────────────────────────────────────────
  const products = [
    { name: 'Casque sans fil Pro', slug: 'casque-sans-fil-pro', description: 'Casque Bluetooth avec réduction de bruit active. Autonomie 30h, charge rapide USB-C.', price: 12999, stock: 50, categoryId: categories[0].id },
    { name: 'Sneaker Urban Runner', slug: 'sneaker-urban-runner', description: 'Baskets légères et respirantes pour la ville. Semelle amortissante, matières recyclées.', price: 8999, stock: 120, categoryId: categories[1].id },
    { name: 'Lampe Scandinavе LED', slug: 'lampe-scandinave-led', description: 'Lampe de bureau au design épuré. Intensité réglable, port USB intégré.', price: 4999, stock: 30, categoryId: categories[2].id },
    { name: 'Clavier mécanique TKL', slug: 'clavier-mecanique-tkl', description: 'Clavier compact sans pavé numérique. Switches rouges silencieux, rétroéclairage RGB.', price: 15999, stock: 25, categoryId: categories[0].id },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: { ...p, vendorId: vendor.id }
    });
  }

  console.log('✅ Produits créés');
  console.log('\n📋 Comptes de test:');
  console.log('  Admin   → admin@shopflow.fr / password123');
  console.log('  Vendeur → vendeur@shopflow.fr / password123');
  console.log('  Acheteur→ acheteur@shopflow.fr / password123');
  console.log('\n🎉 Seed terminé !');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
