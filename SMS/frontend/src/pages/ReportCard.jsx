import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

export default function ReportCard() {
  const { user } = useContext(AuthContext);
  const [studentStats, setStudentStats] = useState(null);
  
  useEffect(() => {
    // Ideally user is role Student
    if (user?.role === 'Student') {
      axios.get('/stats/student/me').then(res => setStudentStats(res.data)).catch(console.error);
    }
  }, [user]);

  const handlePrint = () => {
    window.print();
  };

  if (!studentStats) return <div className="p-6 text-slate-600">Loading Report Card...</div>;

  return (
    <div className="min-h-screen bg-transparent pb-10">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-4xl border border-white/50 bg-white/75 px-6 py-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-indigo-600">Academic record</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Official Report Card</h1>
          <p className="mt-2 text-sm text-slate-500">View and print the student performance summary.</p>
        </div>

    <div className="rounded-4xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] sm:p-8">
      <style>
        {`
          @media print {
            body { margin: 0; padding: 0; background: white; }
            .no-print { display: none; }
            @page { size: A4; margin: 20mm; }
          }
        `}
      </style>

      <div className="no-print mb-6 flex justify-center">
        <button onClick={handlePrint} className="rounded-full bg-linear-to-r from-slate-900 to-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5">
          🖨️ Print Report Card
        </button>
      </div>

      <div className="rounded-3xl border-2 border-slate-900 p-6 sm:p-10">
        <div className="mb-10 border-b-2 border-slate-900 pb-6 text-center">
          <h1 className="m-0 text-4xl font-black uppercase tracking-tight text-slate-900">Official Report Card</h1>
          <p className="mt-2 text-lg text-slate-600">Academic Year: 2023 - 2024</p>
        </div>

        <div className="mb-10 grid gap-4 text-lg sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 px-4 py-3"><strong>Student Name:</strong> {studentStats.profile.name}</div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3"><strong>Student ID:</strong> {studentStats.profile.email.split('@')[0]}</div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3"><strong>Grade Level:</strong> {studentStats.profile.grade || 'N/A'}</div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3"><strong>Role:</strong> {studentStats.profile.role}</div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full border-collapse text-center text-sm sm:text-base">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="border border-slate-900 px-4 py-4">Subject</th>
                <th className="border border-slate-900 px-4 py-4">Test (20%)</th>
                <th className="border border-slate-900 px-4 py-4">Midterm (30%)</th>
                <th className="border border-slate-900 px-4 py-4">Final (50%)</th>
                <th className="border border-slate-900 px-4 py-4">Total (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {studentStats.grades && studentStats.grades.length > 0 ? (
                studentStats.grades.map(g => (
                  <tr key={g._id} className="transition hover:bg-slate-50">
                    <td className="border border-slate-200 px-4 py-4 font-bold text-left text-slate-900">{g.subject}</td>
                    <td className="border border-slate-200 px-4 py-4">{g.marks.test}</td>
                    <td className="border border-slate-200 px-4 py-4">{g.marks.midterm}</td>
                    <td className="border border-slate-200 px-4 py-4">{g.marks.final}</td>
                    <td className="border border-slate-200 px-4 py-4 font-bold text-slate-900">{g.percentage}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="border border-slate-200 px-4 py-8 text-slate-500">No grades available at this time.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-10 grid gap-6 border-t border-slate-200 pt-6 sm:grid-cols-3">
          <div className="text-center">
            <div className="mb-2 h-8 border-b border-slate-900"></div>
            <strong>Class Teacher Signature</strong>
          </div>
          <div className="text-center">
            <div className="mb-2 h-8 border-b border-slate-900"></div>
            <strong>Principal Signature</strong>
          </div>
          <div className="text-center">
            <p className="mb-2">{new Date().toLocaleDateString()}</p>
            <div className="mb-2 border-b border-slate-900"></div>
            <strong>Date Generated</strong>
          </div>
        </div>
      </div>
    </div>
      </div>
    </div>
  );
}
