import "dotenv/config";
import { PrismaClient, Role, LoanStatus } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@lab.edu" },
    update: {},
    create: {
      name: "Lab Admin",
      email: "admin@lab.edu",
      passwordHash: "temp_hash_m2",
      role: Role.ADMIN,
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: "student1@lab.edu" },
    update: {},
    create: {
      name: "Chum Kimchhun",
      email: "student1@lab.edu",
      passwordHash: "temp_hash_m2",
      role: Role.STUDENT,
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "student2@lab.edu" },
    update: {},
    create: {
      name: "Dara Sok",
      email: "student2@lab.edu",
      passwordHash: "temp_hash_m2",
      role: Role.STUDENT,
    },
  });

  const existingOscilloscope = await prisma.equipment.findFirst({
    where: { name: "Digital Oscilloscope 100MHz" },
  });

  const oscilloscope =
    existingOscilloscope ??
    (await prisma.equipment.create({
      data: {
        name: "Digital Oscilloscope 100MHz",
        category: "Electronics",
        description: "2-channel benchtop digital storage oscilloscope for circuit labs.",
        totalQuantity: 6,
        availableQuantity: 4,
      },
    }));

  const existingKit = await prisma.equipment.findFirst({
    where: { name: "Arduino Sensor Kit" },
  });

  const sensorKit =
    existingKit ??
    (await prisma.equipment.create({
      data: {
        name: "Arduino Sensor Kit",
        category: "Microcontrollers",
        description: "Sensors, jumper wires, and breadboards for embedded prototypes.",
        totalQuantity: 12,
        availableQuantity: 12,
      },
    }));

  const existingLoanCount = await prisma.loan.count();
  if (existingLoanCount === 0) {
    await prisma.loan.createMany({
      data: [
        {
          userId: student1.id,
          equipmentId: oscilloscope.id,
          quantity: 2,
          startDate: new Date("2026-12-03T08:00:00.000Z"),
          endDate: new Date("2026-12-10T17:00:00.000Z"),
          reason: "Senior embedded systems lab signal testing",
          status: LoanStatus.APPROVED,
        },
        {
          userId: student2.id,
          equipmentId: sensorKit.id,
          quantity: 1,
          startDate: new Date("2026-12-04T08:00:00.000Z"),
          endDate: new Date("2026-12-08T17:00:00.000Z"),
          reason: "IoT course prototype build",
          status: LoanStatus.PENDING,
        },
      ],
    });
  }

  console.log("Seed completed:", {
    adminId: admin.id,
    student1Id: student1.id,
    student2Id: student2.id,
    oscilloscopeId: oscilloscope.id,
    sensorKitId: sensorKit.id,
  });
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });