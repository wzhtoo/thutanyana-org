import type { Prisma } from '@prisma/client';
// Login, reset issuance and reset consumption must serialize on the same user row.
export async function lockUser(tx: Prisma.TransactionClient, userId: string) {
  await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
}
