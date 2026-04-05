const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');
const Class = require('../models/Class');

// @desc    Record or update attendance for a class
// @route   POST /api/classroom/attendance
// @access  Private (Teacher/Admin)
const recordAttendance = async (req, res) => {
  try {
    const { classId, date, records, teacherId } = req.body;

    // FIX: If no classId is provided (e.g. from general list), try to find a valid Class ID or create a placeholder
    let targetClassId = classId;
    if (!targetClassId || targetClassId === 'General') {
      const firstClass = await Class.findOne();
      if (firstClass) {
        targetClassId = firstClass._id;
      } else {
        // Fallback: create a Default Class if none exists to avoid validation error
        const placeholderClass = await Class.findOneAndUpdate(
          { name: 'Default' },
          { name: 'Default', teacher: req.user.id, subject: 'General' },
          { upsert: true, new: true }
        );
        targetClassId = placeholderClass._id;
      }
    }

    const attendance = await Attendance.create({
      class: targetClassId,
      date: date || Date.now(),
      records,
      recordedBy: teacherId || req.user.id
    });

    res.status(201).json({ message: 'Attendance recorded successfully', attendance });
  } catch (error) {
    console.error('Attendance Error:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Bulk save/update grades (like a spreadsheet)
// @route   POST /api/classroom/grades
// @access  Private (Teacher/Admin)
const saveGrades = async (req, res) => {
  try {
    const { classId, subject, teacherId, gradesData } = req.body;
    
    const results = [];

    for (let data of gradesData) {
      let grade = await Grade.findOne({ student: data.student, class: classId, subject });

      if (grade) {
        grade.marks = data.marks;
        grade.teacher = teacherId || req.user.id;
        await grade.save();
        results.push(grade);
      } else {
        const newGrade = await Grade.create({
          student: data.student,
          class: classId,
          subject,
          teacher: teacherId || req.user.id,
          marks: data.marks
        });
        results.push(newGrade);
      }
    }

    res.status(200).json({ message: 'Grades saved successfully', results });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get grades for a specific class and subject
// @route   GET /api/classroom/grades/:classId/:subject
// @access  Private (Teacher/Admin)
const getGrades = async (req, res) => {
  try {
    const { classId, subject } = req.params;
    
    const grades = await Grade.find({ class: classId, subject })
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email' }
      });

    res.status(200).json(grades);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { recordAttendance, saveGrades, getGrades };
