import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await SecureStore.getItemAsync('attendance_token');
        if (token) {
          const { data } = await api.get('/auth/me');
          if (active) setUser(data.user);
        }
      } catch {
        await SecureStore.deleteItemAsync('attendance_token');
      } finally {
        if (active) setBootstrapping(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const login = async (emailOrRoll, password) => {
    const { data } = await api.post('/auth/login', { emailOrRoll: emailOrRoll.trim(), password });
    await SecureStore.setItemAsync('attendance_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('attendance_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout, bootstrapping }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}