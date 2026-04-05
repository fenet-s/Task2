const express = require('express');
const router = express.Router();
const { registerStudent, getStudents, setGradeFee, getGradeFees } = require('../controllers/studentController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Get all students (visible to Teachers and Admins)
router.get('/', verifyToken, checkRole(['Admin', 'Teacher']), getStudents);

// Register a new student (Now public so students can register themselves)
router.post('/', registerStudent);

// Manage grade fee rules
router.post('/grade-fee', verifyToken, checkRole(['Admin']), setGradeFee);
router.get('/grade-fee', getGradeFees);

module.exports = router;