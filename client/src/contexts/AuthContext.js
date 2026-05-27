import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.token) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const normalizeUser = (result) => {
    if (result?.user && result?.token) {
      return { ...result.user, token: result.token };
    }
    return result;
  };

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const result = await authAPI.login({ email, password });
      const userData = normalizeUser(result);
      setUser(userData);
      return userData;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    try {
      const result = await authAPI.register({ name, email, password });
      const userData = normalizeUser(result);
      setUser(userData);
      return userData;
    } finally {
      setLoading(false);
    }
  }, []);

  const googleLogin = useCallback(async (googleData) => {
    setLoading(true);
    try {
      const result = await authAPI.googleAuth(googleData);
      const userData = normalizeUser(result);
      setUser(userData);
      return userData;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    const result = await authAPI.updateProfile(profileData);
    setUser(prev => ({ ...prev, ...result }));
    return result;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, updateProfile, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
