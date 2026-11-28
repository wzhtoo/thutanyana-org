import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createDb } from '../src/lib/db.js';
import { z } from 'zod';
const input = z
  .object({
    ADMIN_EMAIL: z.string().email(),
    ADMIN_PASSWORD: z.string().min(12).max(128),
    ADMIN_NAME: z.string().min(1).default('Administrator'),
  })
  .safeParse(process.env);
if (!input.success) {
  console.error(
    'Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in backend/.env, then run again.',
  );
  process.exit(1);
}
const db = createDb();
try {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name } = input.data;
  const existing = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    console.error('This admin already exists. No password was changed.');
    process.exitCode = 1;
  } else {
    await db.user.create({
      data: { email: email.toLowerCase(), name, passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log('Administrator created. Remove ADMIN_PASSWORD from the environment after setup.');
  }
} finally {
  await db.$disconnect();
}
