import { createContext, useContext, useState } from 'react';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('tv_user') || 'null'));
  const login = ({ token, user }) => { localStorage.setItem('tv_token', token); localStorage.setItem('tv_user', JSON.stringify(user)); setUser(user); };
  const logout = () => { localStorage.removeItem('tv_token'); localStorage.removeItem('tv_user'); setUser(null); };
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}
