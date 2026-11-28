import { z } from 'zod';

// Shared only by account-setup CLIs; authorization still belongs to the API guard.
export const adminSetupSchema = z.object({
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(12).max(128),
  ADMIN_NAME: z.string().min(1).default('Administrator'),
});
