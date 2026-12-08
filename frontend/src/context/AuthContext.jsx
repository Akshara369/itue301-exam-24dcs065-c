import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

function readSession() {
  try {
    const savedSession = sessionStorage.getItem('medislot-session');
    return savedSession ? JSON.parse(savedSession) : { user: null, token: null, role: null };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  function login({ user, token, role }) {
    const nextSession = { user, token, role: role || user?.role || null };
    sessionStorage.setItem('medislot-session', JSON.stringify(nextSession));
    setSession(nextSession);
  }

  function logout() {
    sessionStorage.removeItem('medislot-session');
    setSession({ user: null, token: null, role: null });
  }

  const value = useMemo(() => ({ ...session, login, logout }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
