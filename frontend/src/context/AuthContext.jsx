import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setTokens, clearTokens, setAuthErrorHandler, getAccessToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  useEffect(() => {
    setAuthErrorHandler(logout);
  }, [logout]);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then(res => setUser(res.user || res))
      .catch(() => { clearTokens(); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (identifier, password, remember = false) => {
    const res = await api.post('/auth/login', { username: identifier, password, rememberMe: remember });
    setTokens(res.token || res.accessToken, res.refreshToken);
    setUser(res.user);
    return res;
  };

  const signup = async (data) => {
    const res = await api.post('/auth/signup', data);
    setTokens(res.token || res.accessToken, res.refreshToken);
    setUser(res.user);
    return res;
  };

  const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
  const resetPassword = (token, password) => api.post('/auth/reset-password', { token, password });

  const changePassword = async (currentPassword, newPassword) => {
    const res = await api.post('/auth/change-password', { currentPassword, newPassword });
    if (res.user) setUser(res.user);
    return res;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, forgotPassword, resetPassword, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
