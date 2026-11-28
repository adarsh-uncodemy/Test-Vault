import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import { Modal, Badge, Empty } from './ui.jsx';

const blankCase = { title: '', steps: '', expected: '', priority: 'medium', status: 'active', automation: { url: '', method: 'GET', expectedStatus: 200 } };
export default function Suites() {
  const [suites, setSuites] = useState([]); const [sel, setSel] = useState(null); const [cases, setCases] = useState([]);
  const [modal, setModal] = useState(null); const [err, setErr] = useState('');
  const loadSuites = async (keep) => { const { data } = await api.get('/suites'); setSuites(data); setSel((p) => data.find((x) => x._id === (keep || p?._id)) || data[0] || null); };
  useEffect(() => { loadSuites(); }, []);
  useEffect(() => { if (sel) api.get('/cases', { params: { suite: sel._id } }).then((r) => setCases(r.data)); else setCases([]); }, [sel?._id]);
  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const m = modal, d = { ...m.data };
      if (m.type === 'suite') { d.tags = typeof d.tags === 'string' ? d.tags.split(',').map((t) => t.trim()).filter(Boolean) : d.tags;
        const r = d._id ? await api.put(`/suites/${d._id}`, d) : await api.post('/suites', d); await loadSuites(r.data._id); }
      else { d.suite = sel._id; if (!d.automation?.url) delete d.automation; d._id ? await api.put(`/cases/${d._id}`, d) : await api.post('/cases', d);
        const r = await api.get('/cases', { params: { suite: sel._id } }); setCases(r.data); loadSuites(sel._id); }
      setModal(null);
    } catch (x) { setErr(errMsg(x)); }
  };
  const delSuite = async (s) => { if (confirm(`Delete "${s.name}" and all its cases?`)) { await api.delete(`/suites/${s._id}`); setSel(null); loadSuites(); } };
  const delCase = async (c) => { if (confirm(`Delete "${c.title}"?`)) { await api.delete(`/cases/${c._id}`); setCases(cases.filter((x) => x._id !== c._id)); loadSuites(sel._id); } };
  const up = (k) => (e) => setModal({ ...modal, data: { ...modal.data, [k]: e.target.value } });
  const upA = (k) => (e) => setModal({ ...modal, data: { ...modal.data, automation: { ...modal.data.automation, [k]: e.target.value } } });
  const d = modal?.data;
  return (
    <>
      <div className="page-head"><h1>Suites & cases</h1><button className="btn" onClick={() => { setErr(''); setModal({ type: 'suite', data: { name: '', description: '', tags: '' } }); }}>New suite</button></div>
      {!suites.length ? <Empty title="No suites yet" text="A suite groups related test cases, like Login or Checkout." /> : (
        <div className="split">
          <div className="list">{suites.map((s) => (
            <button key={s._id} className={`list-item ${sel?._id === s._id ? 'active' : ''}`} onClick={() => setSel(s)}>
              <strong>{s.name}</strong><small>{s.caseCount} cases</small></button>))}</div>
          {sel && <section className="panel">
            <div className="page-head sm"><div><h2>{sel.name}</h2><p className="muted">{sel.description}</p></div>
              <div className="row"><button className="btn ghost sm" onClick={() => { setErr(''); setModal({ type: 'suite', data: { ...sel, tags: (sel.tags || []).join(', ') } }); }}>Edit</button>
                <button className="btn ghost sm danger" onClick={() => delSuite(sel)}>Delete</button>
                <button className="btn sm" onClick={() => { setErr(''); setModal({ type: 'case', data: blankCase }); }}>Add case</button></div></div>
            {!cases.length ? <Empty title="No test cases" text="Add the first case to this suite." /> : (
              <div className="table-wrap"><table><thead><tr><th>Title</th><th>Priority</th><th>Type</th><th /></tr></thead><tbody>
                {cases.map((c) => <tr key={c._id}><td data-l="Title"><strong>{c.title}</strong><br /><small className="muted">{c.expected}</small></td>
                  <td data-l="Priority"><Badge kind={c.priority}>{c.priority}</Badge></td><td data-l="Type">{c.automation?.url ? 'Automated' : 'Manual'}{c.status === 'draft' && ' · draft'}</td>
                  <td className="actions"><button className="link" onClick={() => { setErr(''); setModal({ type: 'case', data: { ...blankCase, ...c, automation: { ...blankCase.automation, ...c.automation } } }); }}>Edit</button><button className="link danger" onClick={() => delCase(c)}>Delete</button></td></tr>)}
              </tbody></table></div>)}
          </section>}
        </div>)}
      {modal && <Modal title={`${d._id ? 'Edit' : 'New'} ${modal.type === 'suite' ? 'suite' : 'test case'}`} onClose={() => setModal(null)}>
        <form onSubmit={save} className="form">{err && <p className="error">{err}</p>}
          {modal.type === 'suite' ? <>
            <label>Name<input required value={d.name} onChange={up('name')} /></label>
            <label>Description<textarea rows={3} value={d.description || ''} onChange={up('description')} /></label>
            <label>Tags (comma separated)<input value={d.tags} onChange={up('tags')} /></label></> : <>
            <label>Title<input required value={d.title} onChange={up('title')} /></label>
            <label>Steps<textarea rows={3} value={d.steps || ''} onChange={up('steps')} /></label>
            <label>Expected result<textarea rows={2} value={d.expected || ''} onChange={up('expected')} /></label>
            <div className="two"><label>Priority<select value={d.priority} onChange={up('priority')}>{['low', 'medium', 'high', 'critical'].map((p) => <option key={p}>{p}</option>)}</select></label>
              <label>Status<select value={d.status} onChange={up('status')}><option>active</option><option>draft</option></select></label></div>
            <fieldset><legend>Automation (optional)</legend>
              <label>URL to check<input type="url" placeholder="https://example.com/health" value={d.automation.url || ''} onChange={upA('url')} /></label>
              <div className="two"><label>Method<select value={d.automation.method} onChange={upA('method')}><option>GET</option><option>POST</option><option>HEAD</option></select></label>
                <label>Expected status<input type="number" value={d.automation.expectedStatus} onChange={upA('expectedStatus')} /></label></div></fieldset></>}
          <button className="btn">Save</button></form></Modal>}
    </>
  );
}
