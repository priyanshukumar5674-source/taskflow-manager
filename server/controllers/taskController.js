const Task = require('../models/Task');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const { body } = require('express-validator');

exports.taskValidation = [
  body('title').trim().notEmpty().withMessage('Task title is required'),
  body('project').notEmpty().withMessage('Project ID is required'),
];

// @desc    Get tasks (with filters, pagination, sorting)
// @route   GET /api/v1/tasks
exports.getTasks = async (req, res, next) => {
  try {
    const { project, status, priority, assignedTo, search, sort, page = 1, limit = 20 } = req.query;
    const query = {};

    if (project) query.project = project;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) query.title = { $regex: search, $options: 'i' };

    // Members can only see tasks assigned to them or in their projects
    if (req.user.role === 'member') {
      const Project = require('../models/Project');
      const memberProjects = await Project.find({ members: req.user._id }).select('_id');
      const projectIds = memberProjects.map((p) => p._id);
      query.$or = [{ assignedTo: req.user._id }, { project: { $in: projectIds } }];
    }

    // Sort options
    let sortObj = { createdAt: -1 };
    if (sort === 'dueDate') sortObj = { dueDate: 1 };
    if (sort === 'priority') sortObj = { priority: -1 };
    if (sort === 'status') sortObj = { status: 1 };

    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title')
      .populate('createdBy', 'name')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: tasks,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/v1/tasks
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo, project, dueDate, priority } = req.body;

    const task = await Task.create({
      title, description, assignedTo, project, dueDate, priority,
      createdBy: req.user._id,
    });

    // Log activity
    await Activity.create({
      user: req.user._id,
      project,
      task: task._id,
      action: 'task_created',
      description: `Created task "${title}"`,
    });

    // Notify assigned user
    if (assignedTo && assignedTo !== req.user._id.toString()) {
      await Notification.create({
        user: assignedTo,
        message: `You've been assigned a new task: "${title}"`,
        type: 'task_assigned',
        relatedTask: task._id,
        relatedProject: project,
      });
    }

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title')
      .populate('createdBy', 'name');

    req.app.locals.io.emit('task_created', populated);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const oldTask = await Task.findById(req.params.id);
    if (!oldTask) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title')
      .populate('createdBy', 'name');

    // Log status change
    if (req.body.status && req.body.status !== oldTask.status) {
      await Activity.create({
        user: req.user._id,
        project: task.project._id || task.project,
        task: task._id,
        action: 'task_status_changed',
        description: `Changed "${task.title}" status from ${oldTask.status} to ${req.body.status}`,
      });
    }

    // Log assignment change
    if (req.body.assignedTo && req.body.assignedTo !== oldTask.assignedTo?.toString()) {
      await Activity.create({
        user: req.user._id,
        project: task.project._id || task.project,
        task: task._id,
        action: 'task_assigned',
        description: `Reassigned task "${task.title}"`,
      });

      await Notification.create({
        user: req.body.assignedTo,
        message: `You've been assigned to task: "${task.title}"`,
        type: 'task_assigned',
        relatedTask: task._id,
      });
    }

    req.app.locals.io.emit('task_updated', task);

    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    req.app.locals.io.emit('task_deleted', req.params.id);
    
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status (for Kanban drag-and-drop)
// @route   PATCH /api/v1/tasks/:id/status
exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'in-progress', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title');

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    await Activity.create({
      user: req.user._id,
      project: task.project._id || task.project,
      task: task._id,
      action: 'task_status_changed',
      description: `Moved "${task.title}" to ${status}`,
    });

    req.app.locals.io.emit('task_updated', task);

    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload attachment to task
// @route   POST /api/v1/tasks/:id/attachments
exports.uploadAttachment = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload a file' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const attachment = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
    };

    task.attachments.push(attachment);
    await task.save();

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title')
      .populate('createdBy', 'name');

    req.app.locals.io.emit('task_updated', populated);
    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete attachment from task
// @route   DELETE /api/v1/tasks/:id/attachments/:attachmentId
exports.deleteAttachment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    task.attachments = task.attachments.filter(
      (a) => a._id.toString() !== req.params.attachmentId
    );
    await task.save();

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title')
      .populate('createdBy', 'name');

    req.app.locals.io.emit('task_updated', populated);
    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle task timer
// @route   PATCH /api/v1/tasks/:id/timer
exports.toggleTimer = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    if (task.timerRunning) {
      // Stop timer
      const now = new Date();
      const diffInSeconds = Math.floor((now - task.timerStartedAt) / 1000);
      task.timeSpent += diffInSeconds;
      task.timerRunning = false;
      task.timerStartedAt = null;
    } else {
      // Start timer
      task.timerRunning = true;
      task.timerStartedAt = new Date();
    }

    await task.save();

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'title')
      .populate('createdBy', 'name');

    req.app.locals.io.emit('task_updated', populated);
    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};
