const Student = require('../models/Student');
const Fee = require('../models/Fee');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');
const Parent = require('../models/Parent');
const Class = require('../models/Class');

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
    const classAttendance = await Attendance.aggregate([
      {
        $group: {
          _id: '$class',
          sessions: { $sum: 1 },
          records: { $push: '$records' },
        }
      }
    ]);

    const attendanceSummary = classAttendance.map((entry) => {
      const records = entry.records.flat();
      const checked = records.length;
      const present = records.filter((record) => record.status === 'Present').length;
      return {
        classId: entry._id,
        sessions: entry.sessions,
        checked,
        present,
        attendanceRate: checked > 0 ? Number(((present / checked) * 100).toFixed(2)) : 0,
      };
    });

    res.status(200).json({
      totalStudents,
      totalRevenue,
      attendance: {
        presentCount,
        totalChecked: totalCount
      },
      attendanceSummary,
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
    const student = await Student.findOne({ user: req.user._id })
      .populate('user', 'name email')
      .populate('guardianContacts.parent');
    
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

    const pendingFees = fees.reduce((sum, fee) => {
      return fee.paid ? sum : sum + Number(fee.amount || 0);
    }, 0);

    res.status(200).json({
      profile: student,
      studentId: student.studentId,
      grade: student.grade,
      grades,
      gradesCount: grades.length,
      fees,
      totalFees: pendingFees,
      attendance: studentAttendance
      ,attendanceCount: studentAttendance.length,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getParentPortalStats = async (req, res) => {
  try {
    const parent = await Parent.findOne({ user: req.user._id })
      .populate('children');

    if (!parent) {
      return res.status(404).json({ message: 'Parent profile not found' });
    }

    const children = [];

    for (const child of parent.children) {
      const childStudent = await Student.findById(child._id).populate('user', 'name email');
      if (!childStudent) continue;

      const grades = await Grade.find({ student: childStudent._id });
      const fees = await Fee.find({ student: childStudent._id }).sort({ createdAt: -1 });
      const attendanceRecords = await Attendance.find({ 'records.student': childStudent._id }).sort({ date: -1 }).limit(30);

      const attendance = attendanceRecords.map((record) => {
        const myRecord = record.records.find((r) => r.student.toString() === childStudent._id.toString());
        return { date: record.date, status: myRecord ? myRecord.status : 'Unknown' };
      });

      children.push({
        profile: childStudent,
        grades,
        fees,
        attendance,
      });
    }

    res.json({
      parent,
      children,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAdminStats, getStudentPortalStats, getParentPortalStats };