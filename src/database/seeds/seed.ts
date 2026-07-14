/* eslint-disable no-console */
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import mongoose from 'mongoose';

import { Role } from '../../common/enums/role.enum';
import { PricingUnit } from '../../modules/catalog/schemas/service.schema';
import { generateReferralCode } from '../../common/utils/code-generator';

dotenv.config();

/**
 * Script d'amorce (seed) des collections GLOBALES communes :
 * - service_categories
 * - services
 * - un compte administrateur par defaut
 *
 * Usage : npm run seed
 */
async function seed() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.GLOBAL_DB_NAME ?? 'djorsit_global';
  if (!uri) {
    throw new Error('MONGODB_URI manquant dans le fichier .env');
  }

  console.log(`Connexion a la base globale "${dbName}"...`);
  await mongoose.connect(uri, { dbName });
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Connexion a la base echouee.');
  }

  // ------------------------------------------------------------- Categories
  const categories = [
    {
      name: 'Lavage Auto',
      slug: 'lavage-auto',
      description: 'Interieur & Exterieur',
      icon: 'directions_car',
      sortOrder: 1,
      isActive: true,
    },
    {
      name: 'Nettoyage Maison',
      slug: 'nettoyage-maison',
      description: 'Domicile et residentiel',
      icon: 'chair',
      sortOrder: 2,
      isActive: true,
    },
    {
      name: 'Entretien Bureau',
      slug: 'entretien-bureau',
      description: 'Espaces professionnels',
      icon: 'desk',
      sortOrder: 3,
      isActive: true,
    },
    {
      name: 'Lavage de Vitres',
      slug: 'lavage-vitres',
      description: 'Vitres et surfaces vitrees',
      icon: 'window',
      sortOrder: 4,
      isActive: true,
    },
  ];

  const categoryCol = db.collection('service_categories');
  const categoryIdBySlug: Record<string, mongoose.Types.ObjectId> = {};
  for (const category of categories) {
    const now = new Date();
    const result = await categoryCol.findOneAndUpdate(
      { slug: category.slug },
      { $set: { ...category, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true, returnDocument: 'after' },
    );
    categoryIdBySlug[category.slug] = result!._id as mongoose.Types.ObjectId;
  }
  console.log(`${categories.length} categories amorcees.`);

  // --------------------------------------------------------------- Services
  const services = [
    {
      name: 'Lavage Complet SUV',
      slug: 'lavage-complet-suv',
      categorySlug: 'lavage-auto',
      basePrice: 15000,
      pricingUnit: PricingUnit.FIXED,
      durationMinutes: 90,
      icon: 'directions_car',
    },
    {
      name: 'Lavage Exterieur Berline',
      slug: 'lavage-exterieur-berline',
      categorySlug: 'lavage-auto',
      basePrice: 7000,
      pricingUnit: PricingUnit.FIXED,
      durationMinutes: 45,
      icon: 'local_car_wash',
    },
    {
      name: 'Nettoyage Complet Maison',
      slug: 'nettoyage-complet-maison',
      categorySlug: 'nettoyage-maison',
      basePrice: 85000,
      pricingUnit: PricingUnit.FIXED,
      durationMinutes: 240,
      icon: 'cleaning_services',
    },
    {
      name: 'Nettoyage apres demenagement',
      slug: 'nettoyage-apres-demenagement',
      categorySlug: 'nettoyage-maison',
      basePrice: 120000,
      pricingUnit: PricingUnit.ON_QUOTE,
      durationMinutes: 300,
      icon: 'home_repair_service',
    },
    {
      name: 'Entretien de Bureau',
      slug: 'entretien-bureau',
      categorySlug: 'entretien-bureau',
      basePrice: 60000,
      pricingUnit: PricingUnit.PER_HOUR,
      durationMinutes: 120,
      icon: 'desk',
    },
    {
      name: 'Lavage de Vitres HP',
      slug: 'lavage-vitres-hp',
      categorySlug: 'lavage-vitres',
      basePrice: 45000,
      pricingUnit: PricingUnit.PER_SQM,
      durationMinutes: 90,
      icon: 'window',
    },
  ];

  const serviceCol = db.collection('services');
  for (const service of services) {
    const now = new Date();
    const { categorySlug, slug, ...rest } = service;
    await serviceCol.updateOne(
      { name: rest.name },
      {
        $set: {
          ...rest,
          category: categoryIdBySlug[categorySlug],
          currency: 'XOF',
          tags: [],
          isActive: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
  }
  console.log(`${services.length} services amorces.`);

  // ------------------------------------------------------- Compte admin
  const adminPhone = '+2250000000000';
  const userCol = db.collection('users');
  const existingAdmin = await userCol.findOne({ phone: adminPhone });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('Admin@2026', 12);
    await userCol.insertOne({
      fullName: 'Administrateur Djorsit',
      phone: adminPhone,
      passwordHash,
      role: Role.ADMIN,
      referralCode: generateReferralCode('ADMIN'),
      referralCredits: 0,
      isActive: true,
      isPhoneVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Compte admin cree : ${adminPhone} / Admin@2026`);
  } else {
    console.log('Compte admin deja existant, ignore.');
  }

  await mongoose.disconnect();
  console.log('Seed termine avec succes.');
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Echec du seed :', error);
    process.exit(1);
  });
