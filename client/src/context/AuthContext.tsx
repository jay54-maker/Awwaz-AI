import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { storageKeys } from '@/utils/storage';

export interface AuthUser {
  name: string;
  email: string;
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser, remember: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser() {
  const raw = localStorage.getItem(storageKeys.user) ?? sessionStorage.getItem(storageKeys.user);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(
    () => localStorage.getItem(storageKeys.token) ?? sessionStorage.getItem(storageKeys.token),
  );
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());

  const login = useCallback((nextToken: string, nextUser: AuthUser, remember: boolean) => {
    const persistentStorage = remember ? localStorage : sessionStorage;
    const transientStorage = remember ? sessionStorage : localStorage;

    transientStorage.removeItem(storageKeys.token);
    transientStorage.removeItem(storageKeys.user);
    persistentStorage.setItem(storageKeys.token, nextToken);
    persistentStorage.setItem(storageKeys.user, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(storageKeys.token);
    localStorage.removeItem(storageKeys.user);
    sessionStorage.removeItem(storageKeys.token);
    sessionStorage.removeItem(storageKeys.user);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, logout }),
    [login, logout, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
}
