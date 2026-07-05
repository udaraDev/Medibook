import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const raw = localStorage.getItem('medibook_auth');
    return raw ? JSON.parse(raw) : null;
  });

  const persist = (data) => {
    localStorage.setItem('medibook_auth', JSON.stringify(data));
    setAuth(data);
    return data.user;
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return persist(data);
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    return persist(data);
  };

  const logout = () => {
    localStorage.removeItem('medibook_auth');
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ user: auth?.user || null, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
