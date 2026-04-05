import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 border-b border-white/20 bg-slate-950/70 text-white shadow-[0_10px_30px_rgba(15,23,42,0.18)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 text-base font-black text-white shadow-lg shadow-blue-500/25">SMS</Link>
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-300">School Management</div>
            <div className="text-lg font-semibold text-white/95">Dashboard</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-2">
          <Link to="/dashboard" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Dashboard</Link>
          {(user.role === 'Admin' || user.role === 'Teacher') && (
            <>
              <Link to="/register-student" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Registration</Link>
              <Link to="/classroom/attendance" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Attendance</Link>
              <Link to="/classroom/grades" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Grades</Link>
            </>
          )}
          {user.role === 'Admin' && (
            <>
              <Link to="/assignments" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Assignments</Link>
              <Link to="/registrar" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Registrar</Link>
              <Link to="/teachers" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Teachers</Link>
              <Link to="/bursar" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Fees</Link>
            </>
          )}
          {user.role === 'Parent' && (
            <Link to="/parent-portal" className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Parent Portal</Link>
          )}
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-white/90">
            {user.name} <span className="text-white/50">•</span> {user.role}
          </div>
          <button onClick={handleLogout} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-slate-100">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
