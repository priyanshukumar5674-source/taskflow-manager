const Task = require('../models/Task');
const Project = require('../models/Project');
const Activity = require('../models/Activity');

// @desc    Get dashboard stats
// @route   GET /api/v1/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const isAdmin = req.user.role === 'admin';

    // Base query — admin sees all, member sees only their tasks
    const taskQuery = isAdmin ? {} : { assignedTo: userId };
    const projectQuery = isAdmin ? {} : { members: userId };

    // Task counts
    const [totalTasks, completedTasks, pendingTasks, inProgressTasks] = await Promise.all([
      Task.countDocuments(taskQuery),
      Task.countDocuments({ ...taskQuery, status: 'completed' }),
      Task.countDocuments({ ...taskQuery, status: 'pending' }),
      Task.countDocuments({ ...taskQuery, status: 'in-progress' }),
    ]);

    // Overdue tasks
    const overdueTasks = await Task.countDocuments({
      ...taskQuery,
      dueDate: { $lt: new Date() },
      status: { $ne: 'completed' },
    });

    // Total projects
    const totalProjects = await Project.countDocuments(projectQuery);

    // Tasks by priority (for pie chart)
    const tasksByPriority = await Task.aggregate([
      { $match: taskQuery },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    // Tasks by status (for pie chart)
    const tasksByStatus = await Task.aggregate([
      { $match: taskQuery },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Tasks per project (for bar chart)
    const tasksByProject = await Task.aggregate([
      { $match: taskQuery },
      { $group: { _id: '$project', count: { $sum: 1 } } },
      { $lookup: { from: 'projects', localField: '_id', foreignField: '_id', as: 'project' } },
      { $unwind: '$project' },
      { $project: { name: '$project.title', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    // Recent activity
    const recentActivity = await Activity.find(isAdmin ? {} : { user: userId })
      .populate('user', 'name avatar')
      .populate('project', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        stats: {
          totalTasks,
          completedTasks,
          pendingTasks,
          inProgressTasks,
          overdueTasks,
          totalProjects,
        },
        charts: {
          tasksByPriority: tasksByPriority.map((t) => ({ name: t._id, value: t.count })),
          tasksByStatus: tasksByStatus.map((t) => ({ name: t._id, value: t.count })),
          tasksByProject: tasksByProject.map((t) => ({ name: t.name, tasks: t.count })),
        },
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};
