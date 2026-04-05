const express = require('express');
const router = express.Router();
const { getAdminStats, getStudentPortalStats } = require('../controllers/statsController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Get Director/Admin 3-Card Dashboard Stats
router.get('/admin', verifyToken, checkRole(['Admin']), getAdminStats);

// Get current student portal profile, grades, and fee log
router.get('/student/me', verifyToken, checkRole(['Student']), getStudentPortalStats);

module.exports = router;