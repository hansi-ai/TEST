import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@pharmacy.com' },
    update: {},
    create: {
      auth0Id: 'auth0|admin123',
      email: 'admin@pharmacy.com',
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      auth0Id: 'auth0|customer123',
      email: 'customer@example.com',
      name: 'John Doe',
      role: 'CUSTOMER',
    },
  });

  console.log('✅ Created users:', { adminUser, customerUser });

  // Create sample prescription drugs
  const prescriptionDrugs = [
    {
      name: 'Amlodipine',
      description: 'Used to treat high blood pressure and chest pain (angina)',
      price: 8500,
      category: 'Prescription Drugs',
      stock: 150,
    },
    {
      name: 'Metformin',
      description: 'First-line medication for type 2 diabetes',
      price: 6000,
      category: 'Prescription Drugs',
      stock: 200,
    },
    {
      name: 'Amoxicillin',
      description: 'Antibiotic used to treat bacterial infections',
      price: 7400,
      category: 'Prescription Drugs',
      stock: 80,
    },
    {
      name: 'Atorvastatin',
      description: 'Used to lower cholesterol and triglycerides',
      price: 9700,
      category: 'Prescription Drugs',
      stock: 5,
    },
    {
      name: 'Lisinopril',
      description: 'Treats high blood pressure and heart failure',
      price: 7200,
      category: 'Prescription Drugs',
      stock: 120,
    },
  ];

  for (const drug of prescriptionDrugs) {
    await prisma.product.upsert({
      where: { id: `seed-${drug.name.toLowerCase().replace(/\s+/g, '-')}` },
      update: drug,
      create: {
        id: `seed-${drug.name.toLowerCase().replace(/\s+/g, '-')}`,
        ...drug,
      },
    });
  }

  console.log('✅ Created prescription drugs');

  // Create sample wellness products
  const wellnessProducts = [
    {
      name: 'Vitamin C 1000mg',
      description: 'Immune system support and antioxidant',
      price: 2500,
      category: 'Wellness',
      stock: 300,
    },
    {
      name: 'Omega-3 Fish Oil',
      description: 'Heart health and brain function support',
      price: 4500,
      category: 'Wellness',
      stock: 180,
    },
    {
      name: 'Multivitamin Complex',
      description: 'Daily nutritional supplement',
      price: 3200,
      category: 'Wellness',
      stock: 250,
    },
  ];

  for (const product of wellnessProducts) {
    await prisma.product.upsert({
      where: { id: `seed-${product.name.toLowerCase().replace(/\s+/g, '-')}` },
      update: product,
      create: {
        id: `seed-${product.name.toLowerCase().replace(/\s+/g, '-')}`,
        ...product,
      },
    });
  }

  console.log('✅ Created wellness products');

  // Create sample baby care products
  const babyCareProducts = [
    {
      name: 'Baby Diaper Size M',
      description: 'Soft and absorbent diapers for babies',
      price: 1800,
      category: 'Baby Care',
      stock: 500,
    },
    {
      name: 'Baby Wet Wipes',
      description: 'Gentle cleansing wipes for sensitive skin',
      price: 650,
      category: 'Baby Care',
      stock: 400,
    },
  ];

  for (const product of babyCareProducts) {
    await prisma.product.upsert({
      where: { id: `seed-${product.name.toLowerCase().replace(/\s+/g, '-')}` },
      update: product,
      create: {
        id: `seed-${product.name.toLowerCase().replace(/\s+/g, '-')}`,
        ...product,
      },
    });
  }

  console.log('✅ Created baby care products');

  // Create sample medical devices
  const medicalDevices = [
    {
      name: 'Digital Thermometer',
      description: 'Fast and accurate temperature measurement',
      price: 1200,
      category: 'Medical Devices',
      stock: 75,
    },
    {
      name: 'Blood Pressure Monitor',
      description: 'Automatic digital blood pressure monitor',
      price: 8500,
      category: 'Medical Devices',
      stock: 35,
    },
  ];

  for (const device of medicalDevices) {
    await prisma.product.upsert({
      where: { id: `seed-${device.name.toLowerCase().replace(/\s+/g, '-')}` },
      update: device,
      create: {
        id: `seed-${device.name.toLowerCase().replace(/\s+/g, '-')}`,
        ...device,
      },
    });
  }

  console.log('✅ Created medical devices');

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
