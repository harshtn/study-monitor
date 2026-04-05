const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');

// Get all tasks
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, subject } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (subject) filter.subject = subject;
    const tasks = await Task.find(filter)
      .populate('subject', 'name color icon')
      .sort({ dueDate: 1, createdAt: -1 });
    res.json(tasks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, user: req.user._id });
    await task.populate('subject', 'name color icon');
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.body.completed) req.body.completedAt = new Date();
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body, { new: true }
    ).populate('subject', 'name color icon');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Task deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
