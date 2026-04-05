import { useState, useEffect } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

export default function Registrar() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState('');
  const [loading, setLoading] = useState(false);

  const [feeGrade, setFeeGrade] = useState('');
  const [feeAmount, setFeeAmount] = useState('');
  const [gradeFees, setGradeFees] = useState([]);

  const [filterGrade, setFilterGrade] = useState('All');

  const fetchStudents = async () => {
    try {
      const res = await axios.get('/students');
      setStudents(res.data);
    } catch (error) {
      console.error('Failed to fetch students', error);
    }
  };

  const fetchGradeFees = async () => {
    try {
      const res = await axios.get('/students/grade-fee');
      setGradeFees(res.data);
    } catch (error) {
      console.error('Failed to fetch grade fees', error);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchGradeFees();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name, email, password, grade };
      await axios.post('/students', payload);
      alert('Student successfully registered!');
      
      // Clear form
      setName(''); setEmail(''); setPassword(''); setGrade('');
      
      // Refresh list
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.message || 'Error occurred registering student.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetGradeFee = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/students/grade-fee', { grade: feeGrade, amount: Number(feeAmount) });
      alert(`Fee successfully configured for ${feeGrade}`);
      setFeeGrade(''); setFeeAmount('');
      fetchGradeFees();
    } catch (error) {
      alert(error.response?.data?.message || 'Error configuring grade fee.');
    }
  };

  const uniqueGrades = ['All', ...new Set(students.map(s => s.grade))];
  const filteredStudents = filterGrade === 'All' ? students : students.filter(s => s.grade === filterGrade);

  return (
    <div className="min-h-screen bg-transparent pb-10">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-4xl border border-white/50 bg-white/75 px-6 py-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600">Registrar</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Registrar Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">Manage student enrollment and fee settings from one place.</p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_1fr_1.5fr]">
          <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
            <div className="mb-6 border-b border-slate-200 pb-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Student intake</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">Register New Student</h2>
            </div>
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"/>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"/>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"/>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Grade / Class Level</label>
                <input type="text" required value={grade} onChange={e => setGrade(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"/>
              </div>
              <button disabled={loading} type="submit" className="w-full rounded-2xl bg-linear-to-r from-blue-600 to-violet-600 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70">
                {loading ? 'Registering...' : 'Register Student'}
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
            <div className="mb-6 border-b border-slate-200 pb-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">Billing rules</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">Grade Fee Configuration</h2>
            </div>
            <form onSubmit={handleSetGradeFee} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Grade / Class Level</label>
                <input type="text" required placeholder="e.g. Grade 1" value={feeGrade} onChange={e => setFeeGrade(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"/>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Monthly Tuition (ETB)</label>
                <input type="number" required placeholder="e.g. 500" value={feeAmount} onChange={e => setFeeAmount(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"/>
              </div>
              <button type="submit" className="w-full rounded-2xl bg-linear-to-r from-emerald-600 to-teal-600 px-4 py-3 font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5">
                Set Grade Fee
              </button>
            </form>

            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Current Fee Settings</h3>
              <ul className="space-y-3">
                {gradeFees.map(gf => (
                  <li key={gf._id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <span className="font-medium text-slate-700">{gf.grade}</span>
                    <span className="font-semibold text-emerald-600">ETB {gf.amount}</span>
                  </li>
                ))}
                {gradeFees.length === 0 && <li className="text-sm text-slate-500">No fee rules configured.</li>}
              </ul>
            </div>
          </div>

          <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
            <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Records</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">Enrolled Students</h2>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold text-slate-600">Filter Grade:</label>
                <select value={filterGrade} onChange={e => setFilterGrade(e.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10">
                  {uniqueGrades.map(g => <option key={`filt-${g}`} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-[0.18em] text-slate-500">
                    <th className="px-4 py-4">ID</th>
                    <th className="px-4 py-4">Name</th>
                    <th className="px-4 py-4">Email</th>
                    <th className="px-4 py-4">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredStudents.map(std => (
                    <tr key={std._id} className="transition hover:bg-slate-50">
                      <td className="px-4 py-4 font-semibold text-blue-700">{std.studentId}</td>
                      <td className="px-4 py-4 text-slate-700">{std.user?.name}</td>
                      <td className="px-4 py-4 text-slate-500">{std.user?.email}</td>
                      <td className="px-4 py-4 font-medium text-slate-700">{std.grade}</td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center text-slate-500">No students found for this grade.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}