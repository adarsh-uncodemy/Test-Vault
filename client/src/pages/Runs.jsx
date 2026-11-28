import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { Badge, Empty, Modal, fmt } from './ui.jsx';

const sum = (r) => { const t = r.results.reduce((a, x) => ({ ...a, [x.result]: (a[x.result] || 0) + 1 }), {}); return t; };
export default function Runs() {
  const [runs, setRuns] = useState([]); const [suites, setSuites] = useState([]); const [open, setOpen] = useState(false);
  const [f, setF] = useState({ suite: '', name: '' }); const [err, setErr] = useState(''); const nav = useNavigate();
  const load = () => api.get('/runs').then((r) => setRuns(r.data));
  useEffect(() => { load(); api.get('/suites').then((r) => { setSuites(r.data); setF((p) => ({ ...p, suite: r.data[0]?._id || '' })); }); }, []);
  const start = async (e) => { e.preventDefault(); try { const { data } = await api.post('/runs', f); nav(`/app/runs/${data._id}`); } catch (x) { setErr(errMsg(x)); } };
  const del = async (r) => { if (confirm(`Delete run "${r.name}"?`)) { await api.delete(`/runs/${r._id}`); load(); } };
  return (
    <>
      <div className="page-head"><h1>Test runs</h1><button className="btn" onClick={() => { setErr(''); setOpen(true); }}>Start a run</button></div>
      {!runs.length ? <Empty title="No runs yet" text="Start a run from a suite to record results for a build." /> : (
        <div className="panel"><div className="table-wrap"><table><thead><tr><th>Run</th><th>Suite</th><th>Date</th><th>Passed</th><th>Failed</th><th>Status</th><th /></tr></thead><tbody>
          {runs.map((r) => { const t = sum(r); return <tr key={r._id}>
            <td data-l="Run"><Link to={`/app/runs/${r._id}`}>{r.name}</Link></td><td data-l="Suite">{r.suiteName}</td><td data-l="Date">{fmt(r.createdAt)}</td>
            <td data-l="Passed">{t.passed || 0}/{r.results.length}</td><td data-l="Failed">{t.failed || 0}</td>
            <td data-l="Status"><Badge kind={r.status === 'completed' ? 'passed' : 'pending'}>{r.status}</Badge></td><td className="actions"><button className="link danger" onClick={() => del(r)}>Delete</button></td></tr>; })}
        </tbody></table></div></div>)}
      {open && <Modal title="Start a test run" onClose={() => setOpen(false)}>
        <form className="form" onSubmit={start}>{err && <p className="error">{err}</p>}
          <label>Suite<select required value={f.suite} onChange={(e) => setF({ ...f, suite: e.target.value })}>{suites.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.caseCount})</option>)}</select></label>
          <label>Run name (optional)<input placeholder="e.g. Release 2.4 smoke" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <button className="btn">Start run</button></form></Modal>}
    </>
  );
}
