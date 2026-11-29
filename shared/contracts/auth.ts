import { z } from 'zod';

export const authPolicy = { minPasswordLength: 15, maxPasswordBytes: 72, resetMinutes: 15 };
export const emailInput = z.string().trim().email().max(254).toLowerCase();
// bcrypt accepts at most 72 UTF-8 bytes. Never silently truncate a new password.
export const passwordInput = z
  .string()
  .min(authPolicy.minPasswordLength)
  .max(authPolicy.maxPasswordBytes)
  .refine(
    (value) => Array.from(value).length >= authPolicy.minPasswordLength,
    'Password must contain at least 15 characters.',
  )
  .refine(
    (value) => new TextEncoder().encode(value).length <= authPolicy.maxPasswordBytes,
    'Password must be at most 72 UTF-8 bytes.',
  );
export const loginInput = z.object({ email: emailInput, password: z.string().min(1).max(128) });
export const forgotPasswordInput = z.object({ email: emailInput });
export const resetTokenInput = z.string().regex(/^[a-f0-9]{64}$/);
export const resetPasswordInput = z
  .object({
    token: resetTokenInput,
    password: passwordInput,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });
export interface AuthUser {
  id: string;
  name: string;
  email: string;
}
export interface AuthOptions {
  passwordReset: boolean;
}
