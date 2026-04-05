const express = require('express');
const router = express.Router();
const { recordPayment, getDefaulters } = require('../controllers/feeController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Only Admins (Bursars) can access fee management endpoints
router.post('/', verifyToken, checkRole(['Admin']), recordPayment);
router.get('/defaulters/:month', verifyToken, checkRole(['Admin']), getDefaulters);

module.exports = router;