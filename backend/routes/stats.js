const express = require('express');
const router = express.Router();
const StudySession = require('../models/StudySession');
const Task = require('../models/Task');
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

// Dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    // Today's study time
    const todaySessions = await StudySession.find({
      user: userId,
      startTime: { $gte: today },
      isActive: false
    });
    const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

    // Weekly study time per day
    const weeklySessions = await StudySession.aggregate([
      { $match: { user: userId, startTime: { $gte: weekAgo }, isActive: false } },
      { $group: { _id: '$date', totalMinutes: { $sum: '$duration' }, sessions: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Subject breakdown (last 30 days)
    const subjectStats = await StudySession.aggregate([
      { $match: { user: userId, startTime: { $gte: monthAgo }, isActive: false } },
      { $group: { _id: '$subject', totalMinutes: { $sum: '$duration' } } },
      { $lookup: { from: 'subjects', localField: '_id', foreignField: '_id', as: 'subject' } },
      { $unwind: '$subject' },
      { $project: { name: '$subject.name', color: '$subject.color', icon: '$subject.icon', totalMinutes: 1 } },
      { $sort: { totalMinutes: -1 } }
    ]);

    // Task stats
    const totalTasks = await Task.countDocuments({ user: userId });
    const completedTasks = await Task.countDocuments({ user: userId, completed: true });
    const overdueTasks = await Task.countDocuments({
      user: userId, completed: false, dueDate: { $lt: new Date() }
    });

    // Streak calculation
    const allDates = await StudySession.distinct('date', { user: userId, isActive: false });
    allDates.sort().reverse();
    let streak = 0;
    const todayStr = today.toISOString().split('T')[0];
    let checkDate = new Date(today);
    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (allDates.includes(dateStr)) { streak++; checkDate.setDate(checkDate.getDate() - 1); }
      else break;
    }

    // Total study hours
    const totalStats = await StudySession.aggregate([
      { $match: { user: userId, isActive: false } },
      { $group: { _id: null, totalMinutes: { $sum: '$duration' }, totalSessions: { $sum: 1 } } }
    ]);

    res.json({
      todayMinutes,
      weeklyData: weeklySessions,
      subjectStats,
      tasks: { total: totalTasks, completed: completedTasks, overdue: overdueTasks, pending: totalTasks - completedTasks },
      streak,
      total: totalStats[0] || { totalMinutes: 0, totalSessions: 0 }
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Students route (admin)
router.get('/students', auth, async (req, res) => {
  const User = require('../models/User');
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
