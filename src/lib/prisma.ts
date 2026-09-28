import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const connectionString = process.env.DATABASE_URL;

export const db = 
  global.prisma || 
  new PrismaClient({ 
    adapter: new PrismaPg(new Pool({ connectionString })) 
  });

if (process.env.NODE_ENV !== "production") global.prisma = db;
