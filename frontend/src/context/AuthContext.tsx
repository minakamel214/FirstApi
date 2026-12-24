import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  api,
  clearSession,
  emailFromToken,
  getSavedEmail,
  getToken,
  saveSession,
  UNAUTHORIZED_EVENT,
} from '../lib/api';

interface AuthValue {
  token: string | null;
  email: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => getToken());
  const [email, setEmail] = useState<string | null>(() => {
    const saved = getToken();
    return getSavedEmail() ?? (saved ? emailFromToken(saved) : null);
  });

  useEffect(() => {
    const onUnauthorized = () => {
      setToken(null);
      setEmail(null);
      navigate('/login', { replace: true });
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [navigate]);

  const login = useCallback(async (userEmail: string, password: string) => {
    const { token: newToken } = await api.login(userEmail, password);
    saveSession(newToken, userEmail);
    setToken(newToken);
    setEmail(userEmail);
  }, []);

  const register = useCallback(async (userEmail: string, password: string) => {
    await api.register(userEmail, password);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setEmail(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  const value = useMemo(
    () => ({ token, email, login, register, logout }),
    [token, email, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth يجب استخدامه داخل AuthProvider');
  return ctx;
}
