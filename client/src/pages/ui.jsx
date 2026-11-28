export const COLORS = { passed: '#178A5B', failed: '#D0453B', blocked: '#D99A00', pending: '#8A97A6' };
export const Badge = ({ kind, children }) => <span className={`badge ${kind}`}>{children ?? kind}</span>;
export const Stat = ({ label, value, hint }) => <div className="stat"><span>{label}</span><strong>{value}</strong>{hint && <small>{hint}</small>}</div>;
export const Empty = ({ title, text, children }) => <div className="empty"><h3>{title}</h3><p>{text}</p>{children}</div>;
export function Modal({ title, onClose, children }) {
  return <div className="modal-wrap" onClick={onClose}><div className="modal" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
    <div className="modal-head"><h3>{title}</h3><button className="x" aria-label="Close" onClick={onClose}>×</button></div>{children}</div></div>;
}
export const fmt = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
