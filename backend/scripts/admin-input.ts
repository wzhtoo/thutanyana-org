import { z } from 'zod';
import { emailInput, passwordInput } from '../../shared/contracts/auth.js';

// Shared only by account-setup CLIs; authorization still belongs to the API guard.
export const adminSetupSchema = z.object({
  ADMIN_EMAIL: emailInput,
  ADMIN_PASSWORD: passwordInput,
  ADMIN_NAME: z.string().min(1).default('Administrator'),
});
