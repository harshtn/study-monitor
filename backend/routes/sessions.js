const express = require('express');
const router = express.Router();
const StudySession = require('../models/StudySession');
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

// Get all sessions (with filters)
router.get('/', auth, async (req, res) => {
  try {
    const { subject, startDate, endDate, limit = 50 } = req.query;
    const filter = { user: req.user._id };
    if (subject) filter.subject = subject;
    if (startDate || endDate) {
      filter.startTime = {};
      if (startDate) filter.startTime.$gte = new Date(startDate);
      if (endDate) filter.startTime.$lte = new Date(endDate);
    }
    const sessions = await StudySession.find(filter)
      .populate('subject', 'name color icon')
      .sort('-startTime')
      .limit(parseInt(limit));
    res.json(sessions);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Start a session
router.post('/start', auth, async (req, res) => {
  try {
    // End any active session first
    await StudySession.updateMany(
      { user: req.user._id, isActive: true },
      { isActive: false, endTime: new Date(), $set: { duration: 0 } }
    );
    const session = await StudySession.create({
      user: req.user._id,
      subject: req.body.subjectId,
      startTime: new Date(),
      isActive: true,
      notes: req.body.notes || ''
    });
    await session.populate('subject', 'name color icon');
    res.status(201).json(session);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Stop a session
router.put('/:id/stop', auth, async (req, res) => {
  try {
    const session = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    
    const endTime = new Date();
    const duration = Math.round((endTime - session.startTime) / 60000); // minutes
    
    session.endTime = endTime;
    session.duration = duration;
    session.isActive = false;
    session.mood = req.body.mood || 'good';
    session.productivity = req.body.productivity || 3;
    session.notes = req.body.notes || session.notes;
    await session.save();

    // Update subject total hours
    await Subject.findByIdAndUpdate(session.subject, { $inc: { totalHours: duration / 60 } });

    await session.populate('subject', 'name color icon');
    res.json(session);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get active session
router.get('/active', auth, async (req, res) => {
  try {
    const session = await StudySession.findOne({ user: req.user._id, isActive: true })
      .populate('subject', 'name color icon');
    res.json(session);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete session
router.delete('/:id', auth, async (req, res) => {
  try {
    await StudySession.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Session deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
