import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts';
import api from '../api.js';
import { Stat, COLORS, Empty, Badge, fmt } from './ui.jsx';

export default function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/stats').then((r) => setS(r.data)).catch(() => setS(false)); }, []);
  if (s === null) return <p className="muted">Loading dashboard…</p>;
  if (s === false) return <Empty title="Can't reach the API" text="Start the server on port 5000 and refresh." />;
  const pie = ['passed', 'failed', 'blocked', 'pending'].map((k) => ({ name: k, value: s.overall[k] })).filter((d) => d.value);
  return (
    <>
      <div className="page-head"><h1>Dashboard</h1><Link to="/app/runs" className="btn">Start a test run</Link></div>
      <div className="stats">
        <Stat label="Pass rate" value={`${s.overall.rate}%`} hint="across executed cases" />
        <Stat label="Suites" value={s.suites} /><Stat label="Test cases" value={s.cases} /><Stat label="Test runs" value={s.runs} />
      </div>
      {!s.runs ? <Empty title="No runs yet" text="Create a suite, add cases, then start your first run."><Link to="/app/suites" className="btn">Create a suite</Link></Empty> : (
        <div className="grid2">
          <section className="panel wide"><h3>Pass rate by run</h3>
            <ResponsiveContainer width="100%" height={260}><AreaChart data={s.trend}>
              <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E6B6F" stopOpacity=".35" /><stop offset="1" stopColor="#0E6B6F" stopOpacity="0" /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" fontSize={12} /><YAxis domain={[0, 100]} unit="%" fontSize={12} width={42} />
              <Tooltip /><Area type="monotone" dataKey="rate" name="Pass rate" stroke="#0E6B6F" strokeWidth={2.5} fill="url(#g)" /></AreaChart></ResponsiveContainer></section>
          <section className="panel"><h3>Result breakdown</h3>
            <ResponsiveContainer width="100%" height={260}><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>{pie.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
            <div className="legend center">{pie.map((d) => <span key={d.name}><i className={`dot ${d.name}`} />{d.name} {d.value}</span>)}</div></section>
          <section className="panel"><h3>Pass rate by suite</h3>
            <ResponsiveContainer width="100%" height={240}><BarChart data={s.suiteRates} layout="vertical" margin={{ left: 8 }}>
              <XAxis type="number" domain={[0, 100]} unit="%" fontSize={12} /><YAxis type="category" dataKey="name" width={90} fontSize={12} /><Tooltip />
              <Bar dataKey="rate" name="Pass rate" fill="#0E6B6F" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></section>
          <section className="panel wide"><h3>Recent runs</h3>
            <div className="table-wrap"><table><thead><tr><th>Run</th><th>Date</th><th>Status</th></tr></thead><tbody>
              {s.recent.map((r) => <tr key={r._id}><td><Link to={`/app/runs/${r._id}`}>{r.name}</Link></td><td>{fmt(r.createdAt)}</td><td><Badge kind={r.status === 'completed' ? 'passed' : 'pending'}>{r.status}</Badge></td></tr>)}
            </tbody></table></div></section>
        </div>)}
    </>
  );
}
