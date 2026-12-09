import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/arenaApi';
import { clearStoredSession } from '../utils/format';

const AuthContext = createContext(null);

// AuthProvider stores the logged-in user and JWT tokens so every page can access useAuth()
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('arenaslot_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('arenaslot_access')));

  // On app load, verify the saved JWT token by fetching fresh user info from /auth/me/
  useEffect(() => {
    const token = localStorage.getItem('arenaslot_access');
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .getMe()
      .then((freshUser) => {
        setUser(freshUser);
        localStorage.setItem('arenaslot_user', JSON.stringify(freshUser));
      })
      .catch(() => {
        clearStoredSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (data) => {
    localStorage.setItem('arenaslot_access', data.access);
    localStorage.setItem('arenaslot_refresh', data.refresh);
    localStorage.setItem('arenaslot_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    return persistSession(data);
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    return persistSession(data);
  };

  const logout = async () => {
    const refresh = localStorage.getItem('arenaslot_refresh');
    try {
      if (refresh) await authApi.logout(refresh);
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      clearStoredSession();
      setUser(null);
    }
  };

  const updateProfile = async (payload) => {
    const updated = await authApi.updateMe(payload);
    localStorage.setItem('arenaslot_user', JSON.stringify(updated));
    setUser(updated);
    return updated;
  };

  const refreshUser = async () => {
    try {
      const freshUser = await authApi.getMe();
      setUser(freshUser);
      localStorage.setItem('arenaslot_user', JSON.stringify(freshUser));
      return freshUser;
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
