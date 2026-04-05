const express = require('express');
const router = express.Router();
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const { registerTeacher, getTeachers } = require('../controllers/teacherController');

router.get('/', verifyToken, checkRole(['Admin']), getTeachers);
router.post('/', verifyToken, checkRole(['Admin']), registerTeacher);

module.exports = router;