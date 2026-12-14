import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiUrl } from '../lib/api';

export interface UserPreferences {
  eqPreset: string;
  playbackSpeed: number;
  crossfadeDuration: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
  role?: 'user' | 'admin';
  isAdmin?: boolean;
  createdAt?: string;
  preferences?: UserPreferences;
}

interface AuthContextType {
  isLoggedIn:        boolean;
  user:              User | null;
  token:             string | null;
  isLoading:         boolean;
  login:             (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register:          (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  updateProfile:     (name: string) => Promise<{ ok: boolean; error?: string }>;
  changePassword:    (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  logout:            () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = 'audiosphere_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user,      setUser]      = useState<User | null>(null);
  const [token,     setToken]     = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [isLoading, setIsLoading] = useState(false);

  const makeUser = (raw: { id: string; name: string; email: string; role?: 'user' | 'admin'; isAdmin?: boolean; createdAt?: string; preferences?: UserPreferences }): User => ({
    ...raw,
    initials: raw.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
  });

  // Restore session from saved token on boot
  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) return;
    fetch(apiUrl('/api/auth/me'), { headers: { Authorization: `Bearer ${saved}` } })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) setUser(makeUser(data));
        else localStorage.removeItem(TOKEN_KEY);
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res  = await fetch(apiUrl('/api/auth/login'), {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.message ?? 'Login failed' };
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(makeUser(data.user));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error — is the server running?' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const res  = await fetch(apiUrl('/api/auth/register'), {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.message ?? 'Registration failed' };
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(makeUser(data.user));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error — is the server running?' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (name: string) => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) return { ok: false, error: 'Not authenticated' };
    try {
      const res = await fetch(apiUrl('/api/auth/profile'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${saved}` },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.message ?? 'Update failed' };
      setUser(makeUser(data.user));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error' };
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) return { ok: false, error: 'Not authenticated' };
    try {
      const res = await fetch(apiUrl('/api/auth/password'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${saved}` },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.message ?? 'Password update failed' };
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error' };
    }
  }, []);

  const updatePreferences = useCallback(async (prefs: Partial<UserPreferences>) => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) return;
    try {
      const res = await fetch(apiUrl('/api/auth/preferences'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${saved}` },
        body: JSON.stringify(prefs),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) setUser(makeUser(data.user));
    } catch {
      // Best-effort sync
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn: !!user, user, token, isLoading, login, register, updateProfile, changePassword, updatePreferences, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
