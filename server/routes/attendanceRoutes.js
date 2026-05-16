const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const {
  markAttendance,
  getAttendance,
  getUserProductivity
} = require('../controllers/attendanceController');

// All attendance routes require authentication
router.use(protect);

router.route('/')
  .get(getAttendance)
  .post(markAttendance);

router.get('/productivity', getUserProductivity);

module.exports = router;
