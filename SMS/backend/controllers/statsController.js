const Student = require('../models/Student');
const Fee = require('../models/Fee');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/stats/admin
// @access  Private (Admin)
const getAdminStats = async (req, res) => {
  try {
    // 1. Total Students
    const totalStudents = await Student.countDocuments();

    // 2. Total Revenue (sum of all fees)
    // Using aggregation to sum the `amount` field where paid is true
    const revenueStats = await Fee.aggregate([
      { $match: { paid: true } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    // 3. Today's Attendance (Let's count how many present today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendancesToday = await Attendance.find({
      date: { $gte: today }
    });

    let presentCount = 0;
    let totalCount = 0;
    attendancesToday.forEach(att => {
      att.records.forEach(record => {
        totalCount++;
        if (record.status === 'Present') presentCount++;
      });
    });
    
    // We can just return the raw numbers or a percentage
    res.status(200).json({
      totalStudents,
      totalRevenue,
      attendance: {
        presentCount,
        totalChecked: totalCount
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Student Portal Stats
// @route   GET /api/stats/student/me
// @access  Private (Student)
const getStudentPortalStats = async (req, res) => {
  try {
    // req.user has _id from the JWT token
    const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email');
    
    if (!student) {
      return res.status(404).json({ message: 'Student Profile not found' });
    }

    const grades = await Grade.find({ student: student._id });
    const fees = await Fee.find({ student: student._id }).sort({ createdAt: -1 });

    // 1. Get attendance records where this student is mentioned
    // 2. Map them to show only this student's status for each date
    const attendanceRecords = await Attendance.find({ 
      'records.student': student._id 
    }).sort({ date: -1 }).limit(30); // Last 30 sessions

    const studentAttendance = attendanceRecords.map(record => {
      const myRecord = record.records.find(r => r.student.toString() === student._id.toString());
      return {
        date: record.date,
        status: myRecord ? myRecord.status : 'Unknown'
      };
    });

    res.status(200).json({
      profile: student,
      grades,
      fees,
      attendance: studentAttendance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAdminStats, getStudentPortalStats };