import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { api, ApiError, apiPaths } from '../lib/api';
import type { AuthUser } from '../../../shared/contracts/auth';

const AuthContext = createContext<{
  user: AuthUser | null;
  checking: boolean;
  busy: boolean;
  error: string;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  invalidate: () => void;
} | null>(null);
function announce() {
  try {
    localStorage.setItem('tn-auth-event', `${Date.now()}-${Math.random()}`);
  } catch {
    /* Storage is optional. */
  }
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const revision = useRef(0);
  const invalidate = useCallback(() => {
    revision.current++;
    setUser(null);
    setChecking(false);
  }, []);
  const check = useCallback(async () => {
    const current = ++revision.current;
    try {
      const account = await api<AuthUser>(apiPaths.me);
      if (current === revision.current) {
        setUser(account);
        setError('');
      }
    } catch (e) {
      if (current !== revision.current) return;
      if (e instanceof ApiError && e.status === 401) {
        setUser(null);
        setError('');
      } else setError(e instanceof Error ? e.message : 'Unable to connect.');
    } finally {
      if (current === revision.current) setChecking(false);
    }
  }, []);
  useEffect(() => {
    void check();
    const visible = () => {
      if (document.visibilityState === 'visible') void check();
    };
    const storage = (event: StorageEvent) => {
      if (event.key === 'tn-auth-event') void check();
    };
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('storage', storage);
    return () => {
      revision.current++;
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('storage', storage);
    };
  }, [check]);
  async function signIn(input: { email: string; password: string }) {
    revision.current++;
    setBusy(true);
    setError('');
    try {
      const account = await api<AuthUser>(apiPaths.login, {
        method: 'POST',
        body: JSON.stringify(input),
      });
      revision.current++;
      setUser(account);
      announce();
    } finally {
      setBusy(false);
      setChecking(false);
    }
  }
  async function signOut() {
    revision.current++;
    setBusy(true);
    setError('');
    try {
      await api(apiPaths.logout, { method: 'POST' });
      invalidate();
      announce();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to sign out.');
      throw e;
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthContext.Provider value={{ user, checking, busy, error, signIn, signOut, invalidate }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth requires AuthProvider.');
  return value;
}
