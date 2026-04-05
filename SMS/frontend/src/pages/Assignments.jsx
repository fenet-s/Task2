import { useEffect, useMemo, useState } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

export default function Assignments() {
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [teacherId, setTeacherId] = useState('');
  const [classId, setClassId] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const res = await axios.get('/assignments/options');
        setTeachers(res.data.teachers || []);
        setClasses(res.data.classes || []);
        setStudents(res.data.students || []);
      } catch (error) {
        setMessage(error.response?.data?.message || 'Failed to load assignment options');
      }
    };

    loadOptions();
  }, []);

  const availableStudents = useMemo(() => students, [students]);

  const toggleStudent = (id) => {
    setSelectedStudents((current) =>
      current.includes(id) ? current.filter((studentId) => studentId !== id) : [...current, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { teacherId, classId: classId || undefined, studentIds: selectedStudents, notes };
      await axios.post('/assignments', payload);
      setMessage('Teacher assignment saved successfully.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to save teacher assignment');
    }
  };

  return (
    <div className="min-h-screen bg-transparent pb-10">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-4xl border border-white/50 bg-white/75 px-6 py-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600">Admin</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Teacher Assignments</h1>
          <p className="mt-2 text-sm text-slate-500">Assign teachers to classes and/or specific students.</p>
        </div>

        {message && (
          <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            {message}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={handleSubmit} className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
            <div className="mb-6 border-b border-slate-200 pb-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Assignment form</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">Create Assignment</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Teacher</label>
                <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10" required>
                  <option value="">Select teacher</option>
                  {teachers.map((teacher) => (
                    <option key={teacher._id} value={teacher._id}>
                      {teacher.user?.name} ({teacher.teacherId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Class (optional)</label>
                <select value={classId} onChange={(e) => setClassId(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10">
                  <option value="">Assign by individual students only</option>
                  {classes.map((klass) => (
                    <option key={klass._id} value={klass._id}>
                      {klass.name} - {klass.subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10" placeholder="Optional assignment notes" />
              </div>

              <button type="submit" className="w-full rounded-2xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5">
                Save Assignment
              </button>
            </div>
          </form>

          <div className="rounded-3xl border border-white/60 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
            <div className="mb-6 border-b border-slate-200 pb-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">Student scope</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">Assign Specific Students</h2>
            </div>

            <div className="mb-4 text-sm text-slate-500">
              Select one or more students below. Teachers will only see students that are assigned.
            </div>

            <div className="max-h-120 space-y-2 overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
              {availableStudents.map((student) => (
                <label key={student._id} className="flex cursor-pointer items-center justify-between rounded-2xl border border-transparent bg-white px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50">
                  <div>
                    <div className="font-semibold text-slate-900">{student.user?.name}</div>
                    <div className="text-sm text-slate-500">{student.studentId} • {student.grade}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student._id)}
                    onChange={() => toggleStudent(student._id)}
                    className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}