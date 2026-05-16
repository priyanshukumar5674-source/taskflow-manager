const Attendance = require('../models/Attendance');
const Task = require('../models/Task');

// Helper to get today's date string in YYYY-MM-DD
const getTodayString = () => new Date().toISOString().split('T')[0];

// @desc    Mark attendance (Check In / Check Out)
// @route   POST /api/v1/attendance
exports.markAttendance = async (req, res, next) => {
  try {
    const today = getTodayString();
    let record = await Attendance.findOne({ user: req.user._id, date: today });

    if (!record) {
      // Check In
      record = await Attendance.create({
        user: req.user._id,
        date: today,
        checkIn: new Date(),
        status: 'present',
      });
      return res.status(201).json({ success: true, data: record, message: 'Checked in successfully' });
    } else if (!record.checkOut) {
      // Check Out
      record.checkOut = new Date();
      await record.save();
      return res.json({ success: true, data: record, message: 'Checked out successfully' });
    } else {
      return res.status(400).json({ success: false, error: 'Already checked out for today' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance records
// @route   GET /api/v1/attendance
exports.getAttendance = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user: req.user._id };
    
    // Support filtering by specific date or user if provided in query params
    if (req.query.date) query.date = req.query.date;
    if (req.user.role === 'admin' && req.query.user) query.user = req.query.user;

    const records = await Attendance.find(query)
      .populate('user', 'name email avatar role')
      .sort({ date: -1, createdAt: -1 })
      .limit(100);

    // Also fetch today's record for the current user
    const today = getTodayString();
    const todayRecord = await Attendance.findOne({ user: req.user._id, date: today });

    res.json({
      success: true,
      data: records,
      todayRecord: todayRecord || null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user productivity (completed tasks, time spent)
// @route   GET /api/v1/attendance/productivity
exports.getUserProductivity = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get all tasks assigned to user
    const tasks = await Task.find({ assignedTo: userId });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    
    // Calculate total time tracked (timeSpent + currently running timer)
    let totalTimeSpent = 0;
    tasks.forEach(task => {
      totalTimeSpent += task.timeSpent;
      if (task.timerRunning && task.timerStartedAt) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - new Date(task.timerStartedAt)) / 1000);
        totalTimeSpent += diffInSeconds;
      }
    });

    res.json({
      success: true,
      data: {
        totalTasks,
        completedTasks,
        totalTimeSpent
      }
    });
  } catch (error) {
    next(error);
  }
};
