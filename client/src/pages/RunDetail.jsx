import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { Badge, Stat } from './ui.jsx';

export default function RunDetail() {
  const { id } = useParams(); const [run, setRun] = useState(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => { api.get(`/runs/${id}`).then((r) => setRun(r.data)); }, [id]);
  if (!run) return <p className="muted">Loading run…</p>;
  const mark = async (r, result) => { const { data } = await api.put(`/runs/${id}/results/${r._id}`, { result, note: r.note }); setRun(data); };
  const note = (rid, v) => setRun({ ...run, results: run.results.map((x) => (x._id === rid ? { ...x, note: v } : x)) });
  const automate = async () => { setBusy(true); setErr(''); try { setRun((await api.post(`/runs/${id}/automate`)).data); } catch (x) { setErr(errMsg(x)); } setBusy(false); };
  const c = (k) => run.results.filter((r) => r.result === k).length;
  const hasAuto = run.results.some((r) => r.result === 'pending' && r.automation?.url);
  return (
    <>
      <div className="page-head"><div><Link to="/app/runs" className="muted">← All runs</Link><h1>{run.name}</h1></div>
        <button className="btn" disabled={busy || !hasAuto} onClick={automate}>{busy ? 'Running checks…' : 'Run automated checks'}</button></div>
      {err && <p className="error">{err}</p>}
      <div className="stats"><Stat label="Passed" value={c('passed')} /><Stat label="Failed" value={c('failed')} /><Stat label="Blocked" value={c('blocked')} /><Stat label="Pending" value={c('pending')} /></div>
      <div className="stack">{run.results.map((r) => (
        <article key={r._id} className={`case-card ${r.result}`}>
          <div className="case-top"><div><h3>{r.title}</h3><div className="row"><Badge kind={r.priority}>{r.priority}</Badge>{r.automation?.url && <Badge kind="pending">automated</Badge>}{r.duration != null && <small className="muted">{r.duration} ms</small>}</div></div><Badge kind={r.result} /></div>
          {r.steps && <pre className="steps-pre">{r.steps}</pre>}{r.expected && <p><b>Expected:</b> {r.expected}</p>}
          <input className="note" placeholder="Add a note" value={r.note || ''} onChange={(e) => note(r._id, e.target.value)} />
          <div className="row"><button className="btn sm pass" onClick={() => mark(r, 'passed')}>Pass</button><button className="btn sm fail" onClick={() => mark(r, 'failed')}>Fail</button><button className="btn sm block" onClick={() => mark(r, 'blocked')}>Block</button></div>
        </article>))}</div>
    </>
  );
}
