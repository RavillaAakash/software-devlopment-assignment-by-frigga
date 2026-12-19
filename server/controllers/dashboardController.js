import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getUtcTodayStart } from '../utils/buildTaskQuery.js';

// GET /api/dashboard/stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const todayStart = getUtcTodayStart();
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);

  const [summary] = await Task.aggregate([
    {
      $facet: {
        totals: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        overdueCount: [
          {
            $match: {
              dueDate: { $ne: null, $lt: todayStart },
              status: { $ne: 'Completed' },
            },
          },
          { $count: 'count' },
        ],
        dueTodayCount: [
          {
            $match: {
              dueDate: { $gte: todayStart, $lt: tomorrowStart },
              status: { $ne: 'Completed' },
            },
          },
          { $count: 'count' },
        ],
        plannedTasks: [
          {
            $match: {
              status: { $ne: 'Completed' },
            },
          },
          {
            $addFields: {
              hasDueDate: { $cond: [{ $ifNull: ['$dueDate', false] }, 0, 1] },
            },
          },
          { $sort: { hasDueDate: 1, dueDate: 1, createdAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              title: 1,
              status: 1,
              priority: 1,
              dueDate: 1,
              createdAt: 1,
            },
          },
        ],
        recentTasks: [
          { $sort: { updatedAt: -1, createdAt: -1 } },
          { $limit: 6 },
          {
            $project: {
              title: 1,
              description: 1,
              status: 1,
              priority: 1,
              dueDate: 1,
              createdAt: 1,
              updatedAt: 1,
            },
          },
        ],
      },
    },
  ]);

  const statusCounts = {
    'To Do': 0,
    'In Progress': 0,
    Completed: 0,
  };
  for (const item of summary.byStatus) {
    if (item._id in statusCounts) {
      statusCounts[item._id] = item.count;
    }
  }

  const priorityCounts = {
    Low: 0,
    Medium: 0,
    High: 0,
  };
  for (const item of summary.byPriority) {
    if (item._id in priorityCounts) {
      priorityCounts[item._id] = item.count;
    }
  }

  const totalTasks = summary.totals[0]?.count || 0;
  const overdueTasks = summary.overdueCount[0]?.count || 0;
  const dueTodayTasks = summary.dueTodayCount[0]?.count || 0;

  res.status(200).json({
    success: true,
    data: {
      totalTasks,
      pendingTasks: statusCounts['To Do'],
      inProgressTasks: statusCounts['In Progress'],
      completedTasks: statusCounts.Completed,
      highPriorityTasks: priorityCounts.High,
      overdueTasks,
      dueTodayTasks,
      byStatus: statusCounts,
      byPriority: priorityCounts,
      plannedTasks: summary.plannedTasks,
      recentTasks: summary.recentTasks,
    },
  });
});
