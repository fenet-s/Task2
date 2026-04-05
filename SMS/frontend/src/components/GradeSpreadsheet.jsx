import { useState } from 'react';
import axios from '../api/axios';
import Navbar from './Navbar';

// Mock students - later fetched from API
const initialStudents = [
  { id: '1', name: 'Abebe Kebede', marks: { test: 0, midterm: 0, final: 0 } },
  { id: '2', name: 'Sara Alemu', marks: { test: 0, midterm: 0, final: 0 } },
  { id: '3', name: 'Dawit Tadesse', marks: { test: 0, midterm: 0, final: 0 } }
];

export default function GradeSpreadsheet() {
  const [students, setStudents] = useState(initialStudents);

  const calculateTotal = (marks) => {
    return (Number(marks.test) || 0) + (Number(marks.midterm) || 0) + (Number(marks.final) || 0);
  };

  const handleChange = (studentId, field, value) => {
    const min = 0;
    // Set max bounds: Test (10%), Midterm (30%), Final (60%)
    const maxBound = field === 'test' ? 10 : field === 'midterm' ? 30 : 60;
    
    // Ensure num stays within limits
    let numValue = Number(value);
    if (numValue < min) numValue = min;
    if (numValue > maxBound) numValue = maxBound;

    setStudents(prev => prev.map(student => {
      if (student.id === studentId) {
        return {
          ...student,
          marks: { ...student.marks, [field]: numValue }
        };
      }
      return student;
    }));
  };

  // Helper component for cells
  const EditableCell = ({ student, field, max }) => (
    <input 
      type="number" 
      min="0"
      max={max}
      value={student.marks[field] || ''}
      onChange={(e) => handleChange(student.id, field, e.target.value)}
      className="w-16 p-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-center"
    />
  );

  const handleSave = async () => {
    const payload = {
      classId: 'mock-class-id', // fetch from route/context
      subject: 'Mathematics',
      teacherId: 'mock-teacher-id', // fetch from auth context
      gradesData: students.map(s => ({
        student: s.id,
        marks: s.marks
      }))
    };

    console.log('Saving Grades Payload:', payload);
    
    try {
      // NOTE: Again, you'll need the JWT auth header here for the middleware
      await axios.post('/classroom/grades', payload);
      alert('Grades successfully stored in Backend!');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Failed to save grades');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-4xl border border-white/50 bg-white/75 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Classroom</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Gradebook: Mathematics</h2>
          </div>

        <div className="mb-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Student Name</th>
                <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Test (10%)</th>
                <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Midterm (30%)</th>
                <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Final (60%)</th>
                <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Total (100%)</th>
                <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {students.map((student) => {
                const total = calculateTotal(student.marks);
                const percentage = total.toFixed(2);
                
                // Simple Grade Letter logic
                let letterGrade = 'F';
                if (total >= 90) letterGrade = 'A';
                else if (total >= 80) letterGrade = 'B';
                else if (total >= 70) letterGrade = 'C';
                else if (total >= 60) letterGrade = 'D';

                return (
                  <tr key={student.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 border-r border-slate-100">
                      {student.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <EditableCell student={student} field="test" max={10} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <EditableCell student={student} field="midterm" max={30} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center border-r border-slate-100">
                      <EditableCell student={student} field="final" max={60} />
                    </td>
                    <td className="bg-slate-50 px-6 py-4 whitespace-nowrap text-center font-bold text-slate-700">
                      {percentage}%
                    </td>
                    <td className={`bg-slate-50 px-6 py-4 whitespace-nowrap text-center font-bold ${
                      letterGrade === 'F' ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {letterGrade}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button 
            onClick={handleSave}
            className="rounded-2xl bg-linear-to-r from-indigo-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5"
          >
            Save to Database
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}