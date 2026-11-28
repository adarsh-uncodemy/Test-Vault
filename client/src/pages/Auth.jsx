import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Auth({ mode }) {
  const reg = mode === 'register';
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const { login } = useAuth(); const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const { data } = await api.post(`/auth/${mode}`, f); login(data); nav('/app'); } catch (x) { setErr(errMsg(x)); }
  };
  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <Link to="/" className="brand"><span className="logo">TV</span>TestVault</Link>
        <h1>{reg ? 'Create your account' : 'Sign in to TestVault'}</h1>
        {err && <p className="error" role="alert">{err}</p>}
        {reg && <label>Name<input required value={f.name} onChange={set('name')} /></label>}
        <label>Email<input required type="email" value={f.email} onChange={set('email')} /></label>
        <label>Password<input required type="password" minLength={6} value={f.password} onChange={set('password')} /></label>
        <button className="btn lg">{reg ? 'Create account' : 'Sign in'}</button>
        <p className="muted">{reg ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}</p>
      </form>
    </div>
  );
}
