import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { initializeFirebaseIfNeeded, onAuthStateChangedCompat, getIdTokenCompat } from '../lib/firebase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    initializeFirebaseIfNeeded();
    const unsubscribe = onAuthStateChangedCompat(async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setInitializing(false);
        return;
      }
      const token = await getIdTokenCompat(firebaseUser);
      const phoneNumber = firebaseUser.phoneNumber;
      try {
        const resp = await api.post('/api/checkUser', { phoneNumber }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Save backend JWT for subsequent API calls if needed
        const backendToken = resp.data.token;
        if (backendToken) {
          api.defaults.headers.common['X-Session-Token'] = backendToken;
        }
        setUser({ ...resp.data.user, phoneNumber });
      } catch (e) {
        console.error('checkUser failed', e);
      } finally {
        setInitializing(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const value = useMemo(() => ({ user, setUser, initializing }), [user, initializing]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
