import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import Layout from './pages/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Suites from './pages/Suites.jsx';
import Runs from './pages/Runs.jsx';
import RunDetail from './pages/RunDetail.jsx';
import Reports from './pages/Reports.jsx';

const Guard = ({ children }) => (useAuth().user ? children : <Navigate to="/login" replace />);
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route path="/app" element={<Dashboard />} />
        <Route path="/app/suites" element={<Suites />} />
        <Route path="/app/runs" element={<Runs />} />
        <Route path="/app/runs/:id" element={<RunDetail />} />
        <Route path="/app/reports" element={<Reports />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
