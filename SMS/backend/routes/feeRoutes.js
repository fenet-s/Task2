const express = require('express');
const router = express.Router();
const { recordPayment, getDefaulters } = require('../controllers/feeController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Admins and Parents can submit fee payments
router.post('/', verifyToken, checkRole(['Admin', 'Parent']), recordPayment);
router.get('/defaulters/:month', verifyToken, checkRole(['Admin']), getDefaulters);

module.exports = router;