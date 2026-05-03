const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email:     { type: String, required: true, lowercase: true },
  otp:       { type: String, required: true },
  purpose:   { type: String, enum: ['registration', 'password_reset'], default: 'registration' }, // Track purpose
  userData:  { type: Object, required: true }, // stores { name, email, hashedPassword, grade } or { newPassword }
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Auto-delete expired OTP documents
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Otp', otpSchema);
