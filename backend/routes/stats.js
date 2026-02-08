const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Apply authentication to all routes
router.use(protect);

// @route   GET /api/stats/dashboard
// @desc    Get dashboard statistics
// @access  Private
router.get('/dashboard', async (req, res) => {
  try {
    let filter = {};

    // Regular users see only their stats
    if (req.user.role !== 'admin') {
      filter.assignedTo = req.user.id;
    }

    // Get task counts by status
    const statusCounts = await Task.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Get task counts by priority
    const priorityCounts = await Task.aggregate([
      { $match: filter },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // Get task counts by category
    const categoryCounts = await Task.aggregate([
      { $match: filter },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Get overdue tasks count
    const overdueFilter = {
      ...filter,
      dueDate: { $lt: new Date() },
      status: { $nin: ['completed', 'cancelled'] }
    };
    const overdueCount = await Task.countDocuments(overdueFilter);

    // Get tasks due today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dueTodayCount = await Task.countDocuments({
      ...filter,
      dueDate: { $gte: today, $lt: tomorrow },
      status: { $nin: ['completed', 'cancelled'] }
    });

    // Get completion rate for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentTasks = await Task.countDocuments({
      ...filter,
      createdAt: { $gte: thirtyDaysAgo }
    });

    const recentCompleted = await Task.countDocuments({
      ...filter,
      createdAt: { $gte: thirtyDaysAgo },
      status: 'completed'
    });

    const completionRate = recentTasks > 0 ? ((recentCompleted / recentTasks) * 100).toFixed(1) : 0;

    // Admin-specific stats
    let adminStats = {};
    if (req.user.role === 'admin') {
      const totalUsers = await User.countDocuments();
      const activeUsers = await User.countDocuments({ isActive: true });
      const totalTasks = await Task.countDocuments();

      adminStats = {
        totalUsers,
        activeUsers,
        totalTasks
      };
    }

    res.json({
      success: true,
      stats: {
        byStatus: statusCounts.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
        byPriority: priorityCounts.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
        byCategory: categoryCounts.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
        overdueCount,
        dueTodayCount,
        completionRate: parseFloat(completionRate),
        recentTasksCount: recentTasks,
        recentCompletedCount: recentCompleted,
        ...adminStats
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

// @route   GET /api/stats/tasks-over-time
// @desc    Get task creation over time (last 30 days)
// @access  Private
router.get('/tasks-over-time', async (req, res) => {
  try {
    let filter = {};

    if (req.user.role !== 'admin') {
      filter.assignedTo = req.user.id;
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const tasksOverTime = await Task.aggregate([
      {
        $match: {
          ...filter,
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: tasksOverTime
    });
  } catch (error) {
    console.error('Get tasks over time error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching task timeline',
      error: error.message
    });
  }
});

// @route   GET /api/stats/productivity
// @desc    Get productivity metrics
// @access  Private
router.get('/productivity', async (req, res) => {
  try {
    let filter = {};

    if (req.user.role !== 'admin') {
      filter.assignedTo = req.user.id;
    }

    // Tasks completed this week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const thisWeekCompleted = await Task.countDocuments({
      ...filter,
      status: 'completed',
      completedAt: { $gte: weekStart }
    });

    // Tasks completed last week
    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);

    const lastWeekCompleted = await Task.countDocuments({
      ...filter,
      status: 'completed',
      completedAt: { $gte: lastWeekStart, $lt: weekStart }
    });

    // Average completion time (in hours)
    const completedTasks = await Task.find({
      ...filter,
      status: 'completed',
      completedAt: { $exists: true }
    }).select('createdAt completedAt').limit(100);

    let avgCompletionTime = 0;
    if (completedTasks.length > 0) {
      const totalTime = completedTasks.reduce((sum, task) => {
        const time = task.completedAt - task.createdAt;
        return sum + time;
      }, 0);
      avgCompletionTime = (totalTime / completedTasks.length / (1000 * 60 * 60)).toFixed(1); // Convert to hours
    }

    res.json({
      success: true,
      productivity: {
        thisWeekCompleted,
        lastWeekCompleted,
        weeklyChange: lastWeekCompleted > 0 
          ? (((thisWeekCompleted - lastWeekCompleted) / lastWeekCompleted) * 100).toFixed(1)
          : 0,
        avgCompletionTimeHours: parseFloat(avgCompletionTime)
      }
    });
  } catch (error) {
    console.error('Get productivity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching productivity metrics',
      error: error.message
    });
  }
});

module.exports = router;
