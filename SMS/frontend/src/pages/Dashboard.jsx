import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [parentData, setParentData] = useState(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        if (!user) return;

        if (active) {
          setPortalError('');
          setPortalLoading(user.role === 'Student');
        }

        if (user.role === 'Admin' || user.role === 'Teacher') {
          const res = await axios.get('/stats/admin');
          setStats(res.data);
        } else if (user.role === 'Student') {
          const res = await axios.get('/stats/student/me');
          if (active) setStudentData(res.data);
        } else if (user.role === 'Parent') {
          const res = await axios.get('/stats/parent/me');
          if (active) setParentData(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
        if (active && user?.role === 'Student') {
          setPortalError(err.response?.data?.message || 'Unable to load your student portal right now.');
        }
      } finally {
        if (active) setPortalLoading(false);
      }
    };
    fetchData();

    return () => {
      active = false;
    };
  }, [user]);

  const studentProfile = studentData?.profile ?? {};
  const studentId = studentData?.studentId || studentProfile.studentId || '—';
  const studentGrade = studentData?.grade || studentProfile.grade || '—';
  const guardianContacts = studentProfile.guardianContacts || [];
  const attendanceCount =
    studentData?.attendanceCount ?? studentData?.attendance?.length ?? 0;
  const gradesCount = studentData?.gradesCount ?? studentData?.grades?.length ?? 0;
  const pendingFees =
    studentData?.totalFees ??
    studentData?.fees?.reduce(
      (sum, fee) => (fee.paid ? sum : sum + Number(fee.amount || 0)),
      0,
    ) ?? 0;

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

        {user.role === 'Student' && portalLoading && (
          <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
            <h3 className="mb-2 text-xl font-bold text-slate-900">Loading student portal…</h3>
            <p className="text-slate-600">Fetching your profile, attendance, and fee summary.</p>
          </div>
        )}

        {user.role === 'Student' && portalError && !portalLoading && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
            <h3 className="mb-2 text-xl font-bold text-rose-900">Student portal unavailable</h3>
            <p className="text-rose-700">{portalError}</p>
          </div>
        )}

        {user.role === 'Student' && !portalLoading && !portalError && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-4 text-xl font-bold text-slate-900">My Information</h3>
              <p className="text-slate-600"><strong className="text-slate-900">Student ID:</strong> {studentId}</p>
              <p className="mt-2 text-slate-600"><strong className="text-slate-900">Grade:</strong> {studentGrade}</p>
              {guardianContacts.length > 0 && (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <h4 className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Guardians</h4>
                  <div className="space-y-3">
                    {guardianContacts.map((guardian, index) => (
                      <div key={`${guardian.parent?._id || guardian.fullName || index}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold text-slate-900">{guardian.fullName}</div>
                            <div className="text-sm text-slate-500">{guardian.relationship || 'Guardian'}</div>
                          </div>
                          {guardian.primary && (
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Primary</span>
                          )}
                        </div>
                        <div className="mt-2 space-y-1 text-sm text-slate-600">
                          {guardian.email && <div>Email: {guardian.email}</div>}
                          {guardian.phone && <div>Phone: {guardian.phone}</div>}
                          {guardian.address && <div>Address: {guardian.address}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-4 text-xl font-bold text-slate-900">Academics</h3>
              <p className="text-slate-600"><strong className="text-slate-900">Attendance:</strong> {attendanceCount} logs</p>
              <p className="mt-2 text-slate-600"><strong className="text-slate-900">Grades Count:</strong> {gradesCount}</p>
            </div>
            <div className="rounded-3xl border border-white/60 bg-linear-to-r from-rose-50 to-orange-50 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] md:col-span-2">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Pending Fees</h3>
              <p className="text-4xl font-black tracking-tight text-rose-600">ETB {pendingFees}</p>
            </div>
          </div>
        )}

        {user.role === 'Parent' && parentData && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <h3 className="mb-3 text-xl font-bold text-slate-900">Parent Portal</h3>
              <p className="text-slate-600">Track your linked children’s attendance, progress, and fee payments.</p>
            </div>

            {parentData.children?.map((child) => (
              <div key={child.profile._id} className="grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
                  <h4 className="mb-4 text-lg font-bold text-slate-900">{child.profile.user?.name}</h4>
                  <p className="text-slate-600"><strong className="text-slate-900">Student ID:</strong> {child.profile.studentId}</p>
                  <p className="mt-2 text-slate-600"><strong className="text-slate-900">Grade:</strong> {child.profile.grade}</p>
                  <p className="mt-2 text-slate-600"><strong className="text-slate-900">Grades:</strong> {child.grades.length}</p>
                  <p className="mt-2 text-slate-600"><strong className="text-slate-900">Payments:</strong> {child.fees.length}</p>
                </div>

                <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
                  <h4 className="mb-4 text-lg font-bold text-slate-900">Recent Attendance</h4>
                  <div className="space-y-2">
                    {child.attendance.slice(0, 5).map((entry) => (
                      <div key={`${child.profile._id}-${entry.date}`} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                        <span className="text-slate-600">{new Date(entry.date).toLocaleDateString()}</span>
                        <span className="font-semibold text-slate-900">{entry.status}</span>
                      </div>
                    ))}
                    {child.attendance.length === 0 && <div className="text-sm text-slate-500">No attendance records yet.</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
