const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const {
  getUsers, updateProfile, getNotifications, markNotificationsRead,
} = require('../controllers/userController');

router.use(protect);

router.get('/', getUsers);
router.put('/profile', updateProfile);
router.get('/notifications', getNotifications);
router.put('/notifications/read', markNotificationsRead);

module.exports = router;
