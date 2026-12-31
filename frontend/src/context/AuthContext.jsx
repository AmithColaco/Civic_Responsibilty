import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

const decodeTokenUser = (token) => {
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    const now = Date.now() / 1000;
    if (decoded.exp && decoded.exp < now) {
      localStorage.removeItem('token');
      return null;
    }
    return {
      name: decoded.name || decoded.NAME || 'Citizen',
      email: decoded.email || decoded.EMAIL || '',
      role: decoded.role || 'citizen',
      department: decoded.department || null,
      wardAssignment: decoded.ward_assignment || null,
    };
  } catch {
    localStorage.removeItem('token');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => decodeTokenUser(localStorage.getItem('token')));

  const login = useCallback((newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(decodeTokenUser(newToken));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const onStorage = () => {
      const current = localStorage.getItem('token');
      setToken(current);
      setUser(decodeTokenUser(current));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

