const Fee = require('../models/Fee');
const Student = require('../models/Student');
const Parent = require('../models/Parent');

// @desc    Record a new payment
// @route   POST /api/fees
// @access  Private (Admin/Bursar)
const recordPayment = async (req, res) => {
  try {
    const { studentId, amount, description, month, dueDate } = req.body;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (req.user.role === 'Parent') {
      const parent = await Parent.findOne({ user: req.user._id });
      if (!parent) {
        return res.status(404).json({ message: 'Parent profile not found' });
      }

      const isLinkedChild = parent.children.some((childId) => childId.toString() === student._id.toString());
      if (!isLinkedChild) {
        return res.status(403).json({ message: 'You can only pay fees for your linked students.' });
      }
    }

    const fee = await Fee.create({
      student: studentId,
      amount,
      description,
      month,
      dueDate,
      paid: true, // Assuming this endpoint records actual payments made
      paymentDate: Date.now(),
    });

    res.status(201).json(fee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get defaulters (students who haven't paid for a specific month)
// @route   GET /api/fees/defaulters/:month
// @access  Private (Admin/Bursar)
const getDefaulters = async (req, res) => {
  try {
    const { month } = req.params;

    // Find all students
    const allStudents = await Student.find().populate('user', 'name email');

    // Find all fees paid for the specified month
    const paidFees = await Fee.find({ month, paid: true });
    
    // Extract IDs of students who have paid
    const paidStudentIds = paidFees.map(fee => fee.student.toString());

    // Filter students who are NOT in the paid list
    const defaulters = allStudents.filter(
      student => !paidStudentIds.includes(student._id.toString())
    );

    res.status(200).json(defaulters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  recordPayment,
  getDefaulters
};