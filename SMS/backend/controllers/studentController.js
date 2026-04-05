const User = require('../models/User');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const GradeFee = require('../models/GradeFee');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Helper to generate IDs
const generateStudentId = async () => {
  const count = await Student.countDocuments();
  return `STU-${(count + 1).toString().padStart(4, '0')}`;
};

const generateParentId = async () => {
  const count = await Parent.countDocuments();
  return `PAR-${(count + 1).toString().padStart(4, '0')}`;
};

const generatePassword = () => crypto.randomBytes(4).toString('hex');

const buildGuardianContacts = (reqBody) => {
  const contacts = Array.isArray(reqBody.guardians) ? reqBody.guardians : [];

  if (contacts.length > 0) {
    return contacts
      .map((contact, index) => ({
        fullName: contact.fullName || contact.name || '',
        email: contact.email || '',
        phone: contact.phone || '',
        relationship: contact.relationship || 'Guardian',
        address: contact.address || '',
        primary: Boolean(contact.primary || index === 0),
      }))
      .filter((contact) => contact.fullName || contact.email || contact.phone);
  }

  const fallbackContact = {
    fullName: reqBody.parent?.fullName || reqBody.parentName || reqBody.guardianName || '',
    email: reqBody.parent?.email || reqBody.parentEmail || '',
    phone: reqBody.parent?.phone || reqBody.parentPhone || '',
    relationship: reqBody.parent?.relationship || reqBody.parentRelationship || 'Guardian',
    address: reqBody.parent?.address || reqBody.parentAddress || '',
    primary: true,
  };

  return fallbackContact.fullName || fallbackContact.email || fallbackContact.phone ? [fallbackContact] : [];
};

const upsertGuardianProfile = async ({ contact, student, studentName }) => {
  if (contact.email) {
    const existingUser = await User.findOne({ email: contact.email });
    if (existingUser && existingUser.role !== 'Parent') {
      throw new Error(`The email ${contact.email} is already used by a ${existingUser.role.toLowerCase()}.`);
    }
  }

  let generatedPassword = null;
  let user = null;

  if (contact.email) {
    user = await User.findOne({ email: contact.email });
  }

  if (!user) {
    generatedPassword = generatePassword();
    user = await User.create({
      name: contact.fullName || `${studentName}'s Guardian`,
      email: contact.email || undefined,
      password: await bcrypt.hash(generatedPassword, 10),
      role: 'Parent',
    });
  }

  let parentProfile = await Parent.findOne({ user: user._id });

  if (!parentProfile && contact.email) {
    parentProfile = await Parent.findOne({ email: contact.email });
  }

  if (parentProfile) {
    parentProfile.fullName = contact.fullName || parentProfile.fullName;
    parentProfile.email = contact.email || parentProfile.email;
    parentProfile.phone = contact.phone || parentProfile.phone;
    parentProfile.relationship = contact.relationship || parentProfile.relationship;
    parentProfile.address = contact.address || parentProfile.address;
    parentProfile.user = parentProfile.user || user._id;
    if (!parentProfile.children.some((childId) => childId.toString() === student._id.toString())) {
      parentProfile.children.push(student._id);
    }
    await parentProfile.save();
  } else {
    parentProfile = await Parent.create({
      user: user._id,
      parentId: await generateParentId(),
      fullName: contact.fullName || `${studentName}'s Guardian`,
      email: contact.email || undefined,
      phone: contact.phone || undefined,
      relationship: contact.relationship || 'Guardian',
      address: contact.address || undefined,
      children: [student._id],
    });
  }

  await Student.findByIdAndUpdate(student._id, {
    $addToSet: { guardians: parentProfile._id },
    $push: {
      guardianContacts: {
        parent: parentProfile._id,
        fullName: parentProfile.fullName,
        email: parentProfile.email || '',
        phone: parentProfile.phone || '',
        relationship: parentProfile.relationship || 'Guardian',
        address: parentProfile.address || '',
        primary: Boolean(contact.primary),
      },
    },
  });

  return {
    parentId: parentProfile.parentId,
    fullName: parentProfile.fullName,
    email: parentProfile.email || null,
    password: generatedPassword,
    primary: Boolean(contact.primary),
  };
};

// @desc    Register a new student (Self-Register or Admin)
// @route   POST /api/students
// @access  Public (so students can self-register)
const registerStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      grade,
      personalDetails = {},
      familyBackground = {},
      parent = {},
      parentName,
      parentEmail,
      parentPhone,
      parentRelationship,
      parentAddress,
      dateOfBirth,
      gender,
      phone,
      address,
      fatherName,
      motherName,
      guardianName,
      occupation,
      notes,
    } = req.body;

    if (email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) return res.status(400).json({ message: 'Email already exists' });
    }

    const studentPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(studentPassword, 10);

    // Ensure the grade has an associated fee setting if we want strict rules, 
    // or just let them register for now.
    const gradeSettings = await GradeFee.findOne({ grade });
    if (!gradeSettings) {
      return res.status(400).json({ message: `Registrar has not configured settings for Grade: ${grade}` });
    }

    // Generate System ID
    const studentId = await generateStudentId();

    // Create User account
    const user = await User.create({
      name,
      email: email || undefined,
      password: hashedPassword,
      role: 'Student'
    });

    const resolvedPersonalDetails = {
      dateOfBirth: personalDetails.dateOfBirth || dateOfBirth || undefined,
      gender: personalDetails.gender || gender || undefined,
      phone: personalDetails.phone || phone || undefined,
      address: personalDetails.address || address || undefined,
    };

    const resolvedFamilyBackground = {
      fatherName: familyBackground.fatherName || fatherName || undefined,
      motherName: familyBackground.motherName || motherName || undefined,
      guardianName: familyBackground.guardianName || guardianName || undefined,
      occupation: familyBackground.occupation || occupation || undefined,
      notes: familyBackground.notes || notes || undefined,
    };

    const guardianContacts = buildGuardianContacts(req.body);

    if (!guardianContacts.length) {
      return res.status(400).json({
        message: 'At least one guardian contact is required to register a student.',
      });
    }

    // Create Student profile linked to User
    const student = await Student.create({
      user: user._id,
      studentId: studentId,
      grade,
      personalDetails: resolvedPersonalDetails,
      familyBackground: resolvedFamilyBackground,
    });

    const guardianCredentials = [];
    for (const contact of guardianContacts) {
      const credentials = await upsertGuardianProfile({
        contact,
        student,
        studentName: name,
      });
      guardianCredentials.push(credentials);
    }

    res.status(201).json({ 
      message: 'Student registered successfully', 
      student,
      feeInfo: `Your monthly tuition is ETB ${gradeSettings.amount}`,
      credentials: {
        studentId,
        password: studentPassword,
      },
      guardianCredentials,
      parentCredentials: guardianCredentials[0] || null,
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
    if (req.user?.role === 'Teacher') {
      const Teacher = require('../models/Teacher');
      const TeacherAssignment = require('../models/TeacherAssignment');

      const teacher = await Teacher.findOne({ user: req.user._id });
      if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });

      const assignments = await TeacherAssignment.find({ teacher: teacher._id });
      const studentIds = [...new Set(assignments.flatMap(a => a.students.map(id => id.toString())))] ;
      const students = await Student.find({ _id: { $in: studentIds } }).populate('user', 'name email');
      return res.status(200).json(students);
    }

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