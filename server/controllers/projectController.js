const Project = require('../models/Project');
const Activity = require('../models/Activity');
const { body } = require('express-validator');

exports.projectValidation = [
  body('title').trim().notEmpty().withMessage('Project title is required'),
];

// @desc    Get all projects (admin: all, member: only assigned)
// @route   GET /api/v1/projects
exports.getProjects = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const query = {};

    // Members can only see projects they belong to
    if (req.user.role === 'member') {
      query.members = req.user._id;
    }

    if (status) query.status = status;
    if (search) query.title = { $regex: search, $options: 'i' };

    const total = await Project.countDocuments(query);
    const projects = await Project.find(query)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: projects,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project
// @route   GET /api/v1/projects/:id
exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar role');

    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    res.json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

// @desc    Create project (admin only)
// @route   POST /api/v1/projects
exports.createProject = async (req, res, next) => {
  try {
    const { title, description, deadline, members } = req.body;

    const project = await Project.create({
      title,
      description,
      deadline,
      createdBy: req.user._id,
      members: members || [req.user._id],
    });

    // Log activity
    await Activity.create({
      user: req.user._id,
      project: project._id,
      action: 'project_created',
      description: `Created project "${title}"`,
    });

    const populated = await Project.findById(project._id)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project (admin only)
// @route   PUT /api/v1/projects/:id
exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    await Activity.create({
      user: req.user._id,
      project: project._id,
      action: 'project_updated',
      description: `Updated project "${project.title}"`,
    });

    res.json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project (admin only)
// @route   DELETE /api/v1/projects/:id
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Delete all tasks in this project
    const Task = require('../models/Task');
    await Task.deleteMany({ project: req.params.id });

    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Add member to project
// @route   POST /api/v1/projects/:id/members
exports.addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    if (project.members.includes(userId)) {
      return res.status(400).json({ success: false, error: 'User is already a member' });
    }

    project.members.push(userId);
    await project.save();

    await Activity.create({
      user: req.user._id,
      project: project._id,
      action: 'member_added',
      description: `Added a member to "${project.title}"`,
    });

    const populated = await Project.findById(project._id)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar');

    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove member from project
// @route   DELETE /api/v1/projects/:id/members/:userId
exports.removeMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    project.members = project.members.filter((m) => m.toString() !== req.params.userId);
    await project.save();

    const populated = await Project.findById(project._id)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar');

    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};
