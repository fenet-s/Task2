import { useState, useEffect, useContext } from 'react';
import axios from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from './Navbar';

export default function AttendanceChecklist() {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get('/students');
        setStudents(response.data);
        const initial = {};
        response.data.forEach(s => { initial[s._id] = 'Present'; });
        setAttendance(initial);
      } catch (err) {
        console.error('Failed to fetch students:', err);
      }
    };
    fetchStudents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const records = Object.keys(attendance).map(studentId => ({
      student: studentId,
      status: attendance[studentId]
    }));
    
    try {
      await axios.post('/classroom/attendance', {
        classId: 'General',
        date,
        records,
        teacherId: user._id || user.id
      });
      alert('Attendance saved successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save attendance');
    }
  };

  return (
    <div className="min-h-screen bg-transparent pb-10">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-4xl border border-white/50 bg-white/75 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Classroom</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">Attendance Checklist</h2>
          </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Record Date</label>
            <input className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="overflow-x-auto">
            <table className="mb-6 w-full table-auto border-collapse overflow-hidden rounded-2xl border border-slate-200">
              <thead>
                <tr className="bg-slate-50 text-left text-xs uppercase tracking-[0.18em] text-slate-500">
                  <th className="border border-slate-200 p-3">Student Name</th>
                  <th className="border border-slate-200 p-3">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {students.map(s => (
                  <tr key={s._id} className="transition hover:bg-slate-50">
                    <td className="border border-slate-200 p-3 font-medium text-slate-800">{s.user?.name || 'Unknown'} - {s.studentId}</td>
                    <td className="border border-slate-200 p-3">
                      <select 
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        value={attendance[s._id]} 
                        onChange={e => setAttendance({...attendance, [s._id]: e.target.value})}
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                        <option value="Late">Late</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="submit" className="rounded-2xl bg-linear-to-r from-blue-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5">Save Attendance</button>
        </form>
        </div>
      </div>
    </div>
  );
}
