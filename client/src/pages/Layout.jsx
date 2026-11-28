import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const links = [['/app', 'Dashboard', true], ['/app/suites', 'Suites & cases'], ['/app/runs', 'Test runs'], ['/app/reports', 'Reports']];
export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth(); const nav = useNavigate();
  return (
    <div className="shell">
      <aside className={`side ${open ? 'open' : ''}`}>
        <div className="brand"><span className="logo">TV</span>TestVault</div>
        <nav onClick={() => setOpen(false)}>{links.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}</nav>
        <div className="side-foot"><span>{user.name}</span><button className="btn ghost sm" onClick={() => { logout(); nav('/'); }}>Sign out</button></div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <div className="topbar"><button className="burger" aria-label="Open menu" onClick={() => setOpen(true)}>☰</button><span className="brand"><span className="logo">TV</span>TestVault</span></div>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
