const User = require('../models/User');
const Student = require('../models/Student');
const GradeFee = require('../models/GradeFee');
const bcrypt = require('bcryptjs');

// Helper to generate IDs
const generateStudentId = async () => {
  const count = await Student.countDocuments();
  return `STU-${(count + 1).toString().padStart(4, '0')}`;
};

// @desc    Register a new student (Self-Register or Admin)
// @route   POST /api/students
// @access  Public (so students can self-register)
const registerStudent = async (req, res) => {
  try {
    const { name, email, password, grade } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already exists' });

    // Ensure the grade has an associated fee setting if we want strict rules, 
    // or just let them register for now.
    const gradeSettings = await GradeFee.findOne({ grade });
    if (!gradeSettings) {
      return res.status(400).json({ message: `Registrar has not configured settings for Grade: ${grade}` });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate System ID
    const studentId = await generateStudentId();

    // Create User account
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'Student'
    });

    // Create Student profile linked to User
    const student = await Student.create({
      user: user._id,
      studentId: studentId,
      grade
    });

    res.status(201).json({ 
      message: 'Student registered successfully', 
      student,
      feeInfo: `Your monthly tuition is ETB ${gradeSettings.amount}`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin/Teacher)
const getStudents = async (req, res) => {
  try {
    const students = await Student.find().populate('user', 'name email');
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Set fee amount for a specific grade
// @route   POST /api/students/grade-fee
// @access  Private (Admin/Registrar)
const setGradeFee = async (req, res) => {
  try {
    const { grade, amount } = req.body;
    let gradeFee = await GradeFee.findOne({ grade });
    if (gradeFee) {
      gradeFee.amount = amount;
      await gradeFee.save();
    } else {
      gradeFee = await GradeFee.create({ grade, amount });
    }
    res.status(200).json({ message: 'Grade fee configured successfully', gradeFee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all grade fee settings
// @route   GET /api/students/grade-fee
// @access  Public
const getGradeFees = async (req, res) => {
  try {
    const fees = await GradeFee.find();
    res.status(200).json(fees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerStudent, getStudents, setGradeFee, getGradeFees };