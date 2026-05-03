const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  duration: { type: Number, default: 0 }, // in minutes
  notes: { type: String, default: '' },
  mood: { type: String, enum: ['great', 'good', 'okay', 'bad'], default: 'good' },
  productivity: { type: Number, min: 1, max: 5, default: 3 },
  isActive: { type: Boolean, default: false },
  date: { type: String }, // YYYY-MM-DD for easy grouping
  createdAt: { type: Date, default: Date.now }
});

studySessionSchema.pre('save', function(next) {
  if (this.startTime) {
    const d = new Date(this.startTime);
    this.date = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  next();
});

module.exports = mongoose.model('StudySession', studySessionSchema);
