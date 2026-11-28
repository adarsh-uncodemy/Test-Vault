import { Link } from 'react-router-dom';
import { useMemo } from 'react';

const KINDS = ['passed', 'passed', 'passed', 'passed', 'failed', 'blocked', 'pending'];
function Matrix() {
  const cells = useMemo(() => Array.from({ length: 60 }, (_, i) => KINDS[(i * 7 + (i % 5) * 3 + Math.floor(i / 9)) % KINDS.length]), []);
  return (
    <div className="matrix-card" aria-label="Sample test execution matrix">
      <div className="matrix-head"><strong>Checkout regression</strong><span>Build 482 · 60 cases</span></div>
      <div className="matrix">{cells.map((k, i) => <i key={i} className={`cell ${k}`} style={{ animationDelay: `${i * 22}ms` }} />)}</div>
      <div className="legend"><span><i className="dot passed" />Passed 41</span><span><i className="dot failed" />Failed 6</span><span><i className="dot blocked" />Blocked 6</span><span><i className="dot pending" />Pending 7</span></div>
    </div>
  );
}

const features = [
  ['Organised suites', 'Group test cases by feature or release, with priorities, steps and expected results in one place.'],
  ['Fast execution', 'Start a run from any suite and mark each case Passed, Failed or Blocked with a note.'],
  ['Automated checks', 'Attach a URL and expected status to a case. TestVault calls it and records the result and timing.'],
  ['Reports that explain', 'Pass-rate trends, results by suite and run history, ready to export as CSV or print.'],
];
const steps = [['Write your cases', 'Add them to a suite.'], ['Start a run', 'Snapshot the suite for this build.'], ['Record results', 'Mark manually or run automated checks.'], ['Review the report', 'See trends and share a CSV.']];

export default function Landing() {
  return (
    <div className="landing">
      <header className="nav">
        <Link to="/" className="brand"><span className="logo">TV</span>TestVault</Link>
        <nav><a href="#features">Features</a><a href="#how">How it works</a></nav>
        <div className="nav-cta"><Link to="/login" className="btn ghost">Sign in</Link><Link to="/register" className="btn">Get started</Link></div>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <h1>Know what passed, what failed, and why.</h1>
          <p>TestVault keeps your test suites, executions and history in one workspace, so every release has a clear answer to "is it ready?".</p>
          <div className="hero-actions"><Link to="/register" className="btn lg">Create free account</Link><Link to="/login" className="btn ghost lg">Try the demo login</Link></div>
          <small>Demo: demo@testvault.dev / demo1234</small>
        </div>
        <Matrix />
      </section>
      <section id="features" className="section">
        <h2>Everything a QA team needs to ship with confidence</h2>
        <div className="feature-grid">{features.map(([t, d]) => <article key={t} className="feature"><h3>{t}</h3><p>{d}</p></article>)}</div>
      </section>
      <section id="how" className="section alt">
        <h2>From test case to report in four steps</h2>
        <ol className="steps">{steps.map(([t, d], i) => <li key={t}><b>{i + 1}</b><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
      </section>
      <section className="section cta-band">
        <h2>Give your next release a paper trail.</h2>
        <Link to="/register" className="btn lg light">Start using TestVault</Link>
      </section>
      <footer className="footer"><span>© {new Date().getFullYear()} TestVault</span><span>Built with MongoDB, Express, React and Node.js</span></footer>
    </div>
  );
}
