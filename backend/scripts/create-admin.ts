import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createDb } from '../src/lib/db.js';
import { adminSetupSchema } from './admin-input.js';
const input = adminSetupSchema.safeParse(process.env);
if (!input.success) {
  console.error(
    'Set ADMIN_EMAIL and ADMIN_PASSWORD (15+ characters, at most 72 UTF-8 bytes) in backend/.env, then run again.',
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
