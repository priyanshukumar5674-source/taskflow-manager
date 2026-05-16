const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const {
  getProjects, getProject, createProject, updateProject, deleteProject,
  addMember, removeMember, projectValidation,
} = require('../controllers/projectController');

router.use(protect); // All project routes require auth

router.route('/')
  .get(getProjects)
  .post(authorize('admin'), projectValidation, validate, createProject);

router.route('/:id')
  .get(getProject)
  .put(authorize('admin'), updateProject)
  .delete(authorize('admin'), deleteProject);

router.post('/:id/members', authorize('admin'), addMember);
router.delete('/:id/members/:userId', authorize('admin'), removeMember);

module.exports = router;
