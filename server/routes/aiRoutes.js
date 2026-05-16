const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { generateTask } = require('../controllers/aiController');

// All AI routes require authentication
router.use(protect);

router.post('/generate-task', generateTask);

module.exports = router;
