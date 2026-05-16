const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const {
  getTasks, getTask, createTask, updateTask, deleteTask,
  updateTaskStatus, uploadAttachment, deleteAttachment,
  toggleTimer, taskValidation,
} = require('../controllers/taskController');

// Multer config
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

router.use(protect);

router.route('/')
  .get(getTasks)
  .post(authorize('admin'), taskValidation, validate, createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(authorize('admin'), deleteTask);

router.patch('/:id/status', updateTaskStatus);

// Attachments
router.post('/:id/attachments', upload.single('file'), uploadAttachment);
router.delete('/:id/attachments/:attachmentId', deleteAttachment);

// Timer
router.patch('/:id/timer', toggleTimer);

module.exports = router;
