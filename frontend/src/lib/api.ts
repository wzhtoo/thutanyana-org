import { apiUrl } from '../../../shared/contracts/routes';
import { ZodError } from 'zod';
export {
  apiPaths,
  postPath,
  messagePath,
  notificationsReadPath,
} from '../../../shared/contracts/routes';
const base = (import.meta as unknown as { env: Record<string, string> }).env.VITE_API_URL || '';
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export function errorMessage(error: unknown, fallback: string) {
  if (error instanceof ZodError) return error.issues[0]?.message || fallback;
  return error instanceof Error ? error.message : fallback;
}
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${base}${apiUrl(path)}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'ThutaNyana',
      ...options.headers,
    },
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new ApiError(data.error || 'Unable to connect. Please try again.', response.status);
  return data as T;
}
