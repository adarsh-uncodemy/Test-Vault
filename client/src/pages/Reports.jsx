import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import api from '../api.js';
import { COLORS, Empty, Badge, fmt } from './ui.jsx';

export default function Reports() {
  const [runs, setRuns] = useState([]); const [suite, setSuite] = useState('all'); const [q, setQ] = useState('');
  useEffect(() => { api.get('/runs').then((r) => setRuns(r.data)); }, []);
  const rows = useMemo(() => runs.filter((r) => (suite === 'all' || r.suiteName === suite) && r.name.toLowerCase().includes(q.toLowerCase())).map((r) => {
    const t = { passed: 0, failed: 0, blocked: 0, pending: 0 }; r.results.forEach((x) => t[x.result]++);
    const ex = t.passed + t.failed + t.blocked; return { ...r, ...t, rate: ex ? Math.round((t.passed / ex) * 100) : 0, date: fmt(r.createdAt) };
  }), [runs, suite, q]);
  const names = [...new Set(runs.map((r) => r.suiteName))];
  const csv = () => {
    const h = 'Run,Suite,Date,Passed,Failed,Blocked,Pending,PassRate%';
    const b = rows.map((r) => [r.name, r.suiteName, r.date, r.passed, r.failed, r.blocked, r.pending, r.rate].map((v) => `"${v}"`).join(','));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[h, ...b].join('\n')], { type: 'text/csv' })); a.download = 'testvault-report.csv'; a.click();
  };
  return (
    <>
      <div className="page-head"><h1>Reports</h1><div className="row noprint"><button className="btn ghost" onClick={() => window.print()}>Print</button><button className="btn" onClick={csv} disabled={!rows.length}>Export CSV</button></div></div>
      <div className="filters noprint"><input placeholder="Search runs" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={suite} onChange={(e) => setSuite(e.target.value)}><option value="all">All suites</option>{names.map((n) => <option key={n}>{n}</option>)}</select></div>
      {!rows.length ? <Empty title="No matching runs" text="Complete a run to see it in your reports." /> : <>
        <section className="panel"><h3>Results per run</h3>
          <ResponsiveContainer width="100%" height={280}><BarChart data={[...rows].reverse().slice(-15)}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={12} width={30} /><Tooltip /><Legend />
            {['passed', 'failed', 'blocked', 'pending'].map((k) => <Bar key={k} dataKey={k} stackId="a" fill={COLORS[k]} />)}</BarChart></ResponsiveContainer></section>
        <section className="panel"><h3>Execution history</h3><div className="table-wrap"><table><thead><tr><th>Run</th><th>Suite</th><th>Date</th><th>Passed</th><th>Failed</th><th>Blocked</th><th>Pass rate</th></tr></thead><tbody>
          {rows.map((r) => <tr key={r._id}><td data-l="Run"><Link to={`/app/runs/${r._id}`}>{r.name}</Link></td><td data-l="Suite">{r.suiteName}</td><td data-l="Date">{r.date}</td><td data-l="Passed">{r.passed}</td><td data-l="Failed">{r.failed}</td><td data-l="Blocked">{r.blocked}</td>
            <td data-l="Pass rate"><Badge kind={r.rate >= 90 ? 'passed' : r.rate >= 70 ? 'blocked' : 'failed'}>{r.rate}%</Badge></td></tr>)}</tbody></table></div></section></>}
    </>
  );
}
