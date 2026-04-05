const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Class = require('../models/Class');
const TeacherAssignment = require('../models/TeacherAssignment');

const getAssignmentOptions = async (req, res) => {
  try {
    const teachers = await Teacher.find().populate('user', 'name email');
    const classes = await Class.find().populate('teacher', 'teacherId').populate('students', 'studentId');
    const students = await Student.find().populate('user', 'name email');

    res.json({ teachers, classes, students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createAssignment = async (req, res) => {
  try {
    const { teacherId, classId, studentIds = [], notes } = req.body;

    if (!teacherId) {
      return res.status(400).json({ message: 'teacherId is required' });
    }

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    const normalizedStudentIds = [...new Set((studentIds || []).filter(Boolean))];
    let assignment = await TeacherAssignment.findOne({ teacher: teacherId, class: classId || null });

    if (assignment) {
      assignment.students = normalizedStudentIds;
      assignment.notes = notes;
      await assignment.save();
    } else {
      assignment = await TeacherAssignment.create({
        teacher: teacherId,
        class: classId || undefined,
        students: normalizedStudentIds,
        notes,
        assignedBy: req.user._id,
      });
    }

    if (classId) {
      await Class.findByIdAndUpdate(classId, {
        teacher: teacherId,
        $addToSet: { students: { $each: normalizedStudentIds } },
      });
    }

    res.status(201).json({ message: 'Teacher assignment saved successfully', assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyAssignments = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher profile not found' });
    }

    const assignments = await TeacherAssignment.find({ teacher: teacher._id })
      .populate('class', 'name subject schedule')
      .populate('students', 'studentId grade')
      .populate({ path: 'students', populate: { path: 'user', select: 'name email' } });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllAssignments = async (req, res) => {
  try {
    const assignments = await TeacherAssignment.find()
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name email' } })
      .populate('class', 'name subject schedule')
      .populate({ path: 'students', populate: { path: 'user', select: 'name email' } });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAssignmentOptions, createAssignment, getMyAssignments, getAllAssignments };