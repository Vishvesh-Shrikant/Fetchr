import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hash } from "argon2";
import { nanoid } from "nanoid";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const db = new PrismaClient({ adapter });

async function main() {
  console.log("Clearing database...");
  
  // Wipe everything in the right order to avoid foreign key constraints
  await db.adminActivityLog.deleteMany();
  await db.notification.deleteMany();
  await db.finderReport.deleteMany();
  await db.medicalRecord.deleteMany();
  await db.qrCode.deleteMany();
  await db.pet.deleteMany();
  await db.user.deleteMany();
  await db.organisation.deleteMany();

  console.log("Database cleared.");
  
  const passwordHash = await hash("password123");

  // 1. Super Admin
  const superAdmin = await db.user.create({
    data: {
      name: "Super Admin",
      email: "superadmin@fetchr.com",
      passwordHash,
      userType: "SYSTEM_ADMIN",
      role: "SUPER_ADMIN",
      isEmailVerified: true,
    }
  });
  console.log(`Super Admin created: ${superAdmin.email}`);

  // 2. NGO Admin
  const orgId = nanoid();
  await db.organisation.create({
    data: {
      id: orgId,
      name: "Happy Paws Rescue",
      email: "contact@happypaws.org",
      phone: "1234567890",
      address: "123 Rescue Lane",
      pincode: "110001",
      city: "New Delhi",
      state: "Delhi",
      contactPersonName: "NGO Admin",
      verificationStatus: "VERIFIED",
    }
  });

  const ngoAdmin = await db.user.create({
    data: {
      name: "NGO Admin",
      email: "admin@happypaws.org",
      passwordHash,
      userType: "ORGANISATION_USER",
      role: "ORG_ADMIN",
      organisationId: orgId,
      isEmailVerified: true,
    }
  });
  console.log(`NGO Admin created: ${ngoAdmin.email} (Org: Happy Paws Rescue)`);

  // 3. Pet Parent
  const petParent = await db.user.create({
    data: {
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash,
      userType: "PET_PARENT",
      role: "ORG_STAFF", // role is essentially ignored for PET_PARENT but required by enum default
      isEmailVerified: true,
    }
  });
  console.log(`Pet Parent created: ${petParent.email}`);
  
  console.log("All passwords are set to: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
