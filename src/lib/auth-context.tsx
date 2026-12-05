'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setAccessToken, getAccessToken, apiErrorMessage } from './api';
import type { Staff, PermissionModule } from './types';

interface AuthContextValue {
  staff: Staff | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  can: (module: PermissionModule) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/staff-auth/me');
      setStaff(data.staff);
    } catch {
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post('/staff-auth/login', { email, password });
      setAccessToken(data.accessToken);
      setStaff(data.staff);
    } catch (err) {
      throw new Error(apiErrorMessage(err));
    }
  };

  const logout = async () => {
    try {
      await api.post('/staff-auth/logout');
    } catch {
      /* ignore */
    }
    setAccessToken(null);
    setStaff(null);
  };

  const can = (module: PermissionModule) => !!staff && (staff.role === 'superadmin' || staff.permissions.includes(module));

  return <AuthContext.Provider value={{ staff, loading, login, logout, can }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
