import { createContext, useCallback, useEffect, useState } from 'react';
import { authApi } from '../api/auth.api';
import { setAccessToken, setOnUnauthorized } from '../api/client';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appConfig, setAppConfig] = useState({
    siteName: 'PassVault',
    clipboardClearSeconds: 30,
    allowPasswordReset: true,
  });

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshConfig = useCallback(async () => {
    try {
      const cfg = await authApi.getPublicConfig();
      if (cfg) setAppConfig(cfg);
    } catch { /* non-fatal */ }
  }, []);

  useEffect(() => {
    setOnUnauthorized(clearSession);
    async function bootstrap() {
      await refreshConfig();
      try {
        const data = await authApi.refresh();
        if (data?.accessToken && data?.user) {
          setAccessToken(data.accessToken);
          setUser(data.user);
        }
      } catch { clearSession(); }
      finally { setLoading(false); }
    }
    bootstrap();
  }, [clearSession, refreshConfig]);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    finally { clearSession(); }
  };

  const refreshProfile = async () => {
    const profile = await authApi.getProfile();
    setUser(profile);
    return profile;
  };

  return (
    <AuthContext.Provider value={{
      user, loading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      appConfig, refreshConfig,
      login, logout, refreshProfile, clearSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
