import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
export function createDb() {
  if (!process.env.DATABASE_URL)
    throw new Error('Set DATABASE_URL in backend/.env before starting the API.');
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 15000,
    }),
  });
}
