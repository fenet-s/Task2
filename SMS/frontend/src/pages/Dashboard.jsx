import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [studentData, setStudentData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user.role === 'Admin' || user.role === 'Teacher') {
          const res = await axios.get('/stats/admin');
          setStats(res.data);
        } else {
          const res = await axios.get('/stats/student/me');
          setStudentData(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      }
    };
    fetchData();
  }, [user]);

  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 overflow-hidden rounded-4xl border border-white/50 bg-white/75 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600">Overview</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Welcome, {user.name}</h1>
              <p className="mt-2 text-sm text-slate-500">Signed in as <span className="font-semibold text-slate-700">{user.role}</span></p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600">
              Secure session active <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
      
        {(user.role === 'Admin' || user.role === 'Teacher') && stats && (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Total Students</h3>
              <p className="text-4xl font-black tracking-tight text-slate-900">{stats.totalStudents}</p>
            </div>
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Total Revenue</h3>
              <p className="text-4xl font-black tracking-tight text-emerald-600">ETB {stats.totalRevenue}</p>
            </div>
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Avg Attendance</h3>
              <p className="text-4xl font-black tracking-tight text-blue-600">{stats.avgAttendance}%</p>
            </div>
          </div>
        )}

        {user.role === 'Student' && studentData && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-4 text-xl font-bold text-slate-900">My Information</h3>
              <p className="text-slate-600"><strong className="text-slate-900">Student ID:</strong> {studentData.studentId}</p>
              <p className="mt-2 text-slate-600"><strong className="text-slate-900">Grade:</strong> {studentData.grade}</p>
            </div>
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-4 text-xl font-bold text-slate-900">Academics</h3>
              <p className="text-slate-600"><strong className="text-slate-900">Attendance:</strong> {studentData.attendanceCount} logs</p>
              <p className="mt-2 text-slate-600"><strong className="text-slate-900">Grades Count:</strong> {studentData.gradesCount}</p>
            </div>
            <div className="rounded-3xl border border-white/60 bg-linear-to-r from-rose-50 to-orange-50 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] md:col-span-2">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Pending Fees</h3>
              <p className="text-4xl font-black tracking-tight text-rose-600">ETB {studentData.totalFees}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
