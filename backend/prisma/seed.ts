import 'dotenv/config'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

// 1. Set up the PostgreSQL pool and driver adapter for Prisma v7
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)

// 2. Instantiate PrismaClient with the adapter
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting database seed...");

  // --------------------------------------------------
  // Departments
  // --------------------------------------------------

  const departments = [
    {
      name: "Infrastructure",
      description: "City infrastructure and public facilities",
    },
    {
      name: "Roads",
      description: "Road maintenance and road-related services",
    },
    {
      name: "Water",
      description: "Water supply and water-related services",
    },
    {
      name: "Sanitation",
      description: "Waste management and sanitation services",
    },
    {
      name: "Construction",
      description: "Construction-related services and inspections",
    },
    {
      name: "Environment",
      description: "Environmental protection and related services",
    },
    {
      name: "Transport",
      description: "Transportation and traffic-related services",
    },
    {
      name: "Public Service",
      description: "General public service administration",
    },
  ];

  for (const department of departments) {
    await prisma.department.upsert({
      where: {
        name: department.name,
      },
      update: {
        description: department.description,
      },
      create: department,
    });
  }

  console.log(`✅ ${departments.length} departments ready.`);

  // --------------------------------------------------
  // Service Categories
  // --------------------------------------------------

  const categories = [
    {
      name: "Road Problem",
      description: "Potholes, damaged roads and other road problems",
    },
    {
      name: "Streetlight",
      description: "Broken or non-functioning streetlights",
    },
    {
      name: "Water Problem",
      description: "Water supply and water infrastructure problems",
    },
    {
      name: "Sanitation",
      description: "Garbage collection and sanitation problems",
    },
    {
      name: "Drainage",
      description: "Blocked or damaged drainage systems",
    },
    {
      name: "Construction",
      description: "Construction-related complaints and requests",
    },
    {
      name: "Environmental Problem",
      description: "Environmental and public-space problems",
    },
    {
      name: "Traffic and Signage",
      description: "Traffic signs and related city issues",
    },
    {
      name: "Public Facility",
      description: "Problems involving public facilities",
    },
    {
      name: "Other",
      description: "Other citizen requests and complaints",
    },
  ];

  for (const category of categories) {
    await prisma.serviceCategory.upsert({
      where: {
        name: category.name,
      },
      update: {
        description: category.description,
      },
      create: category,
    });
  }

  console.log(`✅ ${categories.length} service categories ready.`);

  // --------------------------------------------------
  // Kebeles
   // --------------------------------------------------
  // Sub-Cities
  // --------------------------------------------------

  const subCities = [
    {
      name: "Abageda",
      code: "SC01",
      description: "Development sub-city record",
    },
    {
      name: "Boku",
      code: "SC02",
      description: "Development sub-city record",
    },
    {
      name: "Dabe",
      code: "SC03",
      description: "Development sub-city record",
    },
    {
      name: "Bolle",
      code: "SC04",
      description: "Development sub-city record",
    },
    {
      name: "Lugo",
      code: "SC05",
      description: "Development sub-city record",
    },
    {
      name: "Dembella",
      code: "SC06",
      description: "Development sub-city record",
    },
  ];

  for (const subCity of subCities) {
    await prisma.subCity.upsert({
      where: {
        name: subCity.name,
      },
      update: {
        code: subCity.code,
        description: subCity.description,
      },
      create: subCity,
    });
  }

  console.log(`✅ ${subCities.length} development sub-cities ready.`);

  // --------------------------------------------------
  // Kebeles
  // --------------------------------------------------
const kebeles = [
  { name: "Kebele 01", code: "K01", subCityCode: "SC01" },
  { name: "Kebele 02", code: "K02", subCityCode: "SC01" },
  { name: "Kebele 03", code: "K03", subCityCode: "SC02" },
  { name: "Kebele 04", code: "K04", subCityCode: "SC02" },
  { name: "Kebele 05", code: "K05", subCityCode: "SC03" },
  { name: "Kebele 06", code: "K06", subCityCode: "SC03" },
  { name: "Kebele 07", code: "K07", subCityCode: "SC04" },
  { name: "Kebele 08", code: "K08", subCityCode: "SC04" },
  { name: "Kebele 09", code: "K09", subCityCode: "SC05" },
  { name: "Kebele 10", code: "K10", subCityCode: "SC06" },
];
  for (const kebele of kebeles) {
  const subCity = await prisma.subCity.findUniqueOrThrow({
    where: {
      code: kebele.subCityCode,
    },
  });

  await prisma.kebele.upsert({
    where: {
      name: kebele.name,
    },
    update: {
      code: kebele.code,
      subCityId: subCity.id,
    },
    create: {
      name: kebele.name,
      code: kebele.code,
      subCityId: subCity.id,
    },
  });
}
  console.log(`✅ ${kebeles.length} development kebeles ready.`);

  // --------------------------------------------------
  // Passwords
  // --------------------------------------------------

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminPassword) {
    throw new Error(
      "SEED_ADMIN_PASSWORD is not configured in the environment."
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  // --------------------------------------------------
  // Department references
  // --------------------------------------------------

  const infrastructure = await prisma.department.findUniqueOrThrow({
    where: {
      name: "Infrastructure",
    },
  });

  const roads = await prisma.department.findUniqueOrThrow({
    where: {
      name: "Roads",
    },
  });

  // --------------------------------------------------
  // Super Admin
  // --------------------------------------------------

  await prisma.user.upsert({
    where: {
      email: "admin@adama.local",
    },
    update: {
      firstName: "System",
      lastName: "Administrator",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      passwordHash,
    },
    create: {
      email: "admin@adama.local",
      firstName: "System",
      lastName: "Administrator",
      role: UserRole.SUPER_ADMIN,
      passwordHash,
      isActive: true,
    },
  });

  console.log("✅ Super administrator ready.");

  // --------------------------------------------------
  // Department Administrator
  // --------------------------------------------------

  await prisma.user.upsert({
    where: {
      email: "infrastructure.admin@adama.local",
    },
    update: {
      firstName: "Infrastructure",
      lastName: "Administrator",
      role: UserRole.DEPARTMENT_ADMIN,
      departmentId: infrastructure.id,
      isActive: true,
      passwordHash,
    },
    create: {
      email: "infrastructure.admin@adama.local",
      firstName: "Infrastructure",
      lastName: "Administrator",
      role: UserRole.DEPARTMENT_ADMIN,
      departmentId: infrastructure.id,
      passwordHash,
      isActive: true,
    },
  });

  console.log("✅ Infrastructure administrator ready.");

  // --------------------------------------------------
  // Supervisor
  // --------------------------------------------------

  await prisma.user.upsert({
    where: {
      email: "roads.supervisor@adama.local",
    },
    update: {
      firstName: "Roads",
      lastName: "Supervisor",
      role: UserRole.SUPERVISOR,
      departmentId: roads.id,
      isActive: true,
      passwordHash,
    },
    create: {
      email: "roads.supervisor@adama.local",
      firstName: "Roads",
      lastName: "Supervisor",
      role: UserRole.SUPERVISOR,
      departmentId: roads.id,
      passwordHash,
      isActive: true,
    },
  });

  console.log("✅ Roads supervisor ready.");

  console.log("🎉 Database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end(); // Properly close the pool connection
  });