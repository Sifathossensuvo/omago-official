import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminApi, TOKEN_KEY } from '../lib/api';

const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);

export function AdminProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!localStorage.getItem(TOKEN_KEY)) { setReady(true); return undefined; }
    adminApi.me().then((r) => alive && setUser(r.user)).catch(() => {}).finally(() => alive && setReady(true));
    const out = () => setUser(null);
    window.addEventListener('kk:logout', out);
    return () => { alive = false; window.removeEventListener('kk:logout', out); };
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await adminApi.login({ email, password });
    localStorage.setItem(TOKEN_KEY, r.token); setUser(r.user);
  }, []);
  const logout = useCallback(() => { localStorage.removeItem(TOKEN_KEY); setUser(null); }, []);
  return <Ctx.Provider value={{ user, ready, login, logout }}>{children}</Ctx.Provider>;
}
