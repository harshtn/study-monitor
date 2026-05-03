const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');
const User    = require('../models/User');
const Otp     = require('../models/Otp');
const auth    = require('../middleware/auth');
const { sendOtpEmail } = require('../utils/mailer');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// STEP 1: Register — validate, hash password, send OTP
router.post('/register', async (req, res) => {
  try {
    const { name, password, grade } = req.body;
    const email = req.body.email?.trim().toLowerCase();
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required.' });
    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered. Please login.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Otp.deleteMany({ email, purpose: 'registration' });
    await Otp.create({ email, otp, purpose: 'registration', userData: { name, email, hashedPassword, grade: grade || '' }, expiresAt });

    await sendOtpEmail(email, otp, name);
    res.status(200).json({ message: 'OTP sent to your email. Please verify to complete registration.' });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Failed to send OTP. Check your email configuration.' });
  }
});

// STEP 2: Verify OTP — confirm code, create user, return token
router.post('/verify-otp', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ message: 'Email and OTP are required.' });

    const record = await Otp.findOne({ email, purpose: 'registration' });
    if (!record)
      return res.status(400).json({ message: 'No pending verification found. Please register again.' });
    if (new Date() > record.expiresAt) {
      await Otp.deleteOne({ _id: record._id });
      return res.status(400).json({ message: 'OTP has expired. Please register again.' });
    }
    if (record.otp !== otp.toString().trim())
      return res.status(400).json({ message: 'Invalid OTP. Please check and try again.' });

    const { name, hashedPassword, grade } = record.userData;
    if (await User.findOne({ email })) {
      await Otp.deleteOne({ _id: record._id });
      return res.status(400).json({ message: 'Email already registered. Please login.' });
    }

    // Save user with already-hashed password, skipping the pre-save hash hook
    const user = await User.collection.insertOne({
      name, email, password: hashedPassword, grade,
      avatar: '', role: 'student', targetHours: 8, createdAt: new Date()
    });
    await Otp.deleteOne({ _id: record._id });

    res.status(201).json({
      token: generateToken(user.insertedId),
      user: { id: user.insertedId, name, email, grade, role: 'student', targetHours: 8 }
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Resend OTP
router.post('/resend-otp', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) return res.status(400).json({ message: 'Email is required.' });
    const record = await Otp.findOne({ email, purpose: 'registration' });
    if (!record)
      return res.status(400).json({ message: 'No pending registration found. Please register again.' });

    const otp = generateOtp();
    record.otp = otp;
    record.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await record.save();
    const name = record.userData.name || 'User';
    await sendOtpEmail(email, otp, name);
    res.json({ message: 'A new OTP has been sent to your email.' });
  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ message: 'Failed to resend OTP.' });
  }
});

// FORGOT PASSWORD: Step 1 — Request OTP for password reset
router.post('/forgot-password', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'No account found with this email.' });

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Otp.deleteMany({ email, purpose: 'password_reset' });
    await Otp.create({
      email,
      otp,
      purpose: 'password_reset',
      userData: {}, // No sensitive data needed
      expiresAt
    });

    await sendOtpEmail(email, otp, user.name);
    res.status(200).json({ message: 'OTP sent to your email. Please verify to reset password.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Failed to send OTP. Check your email configuration.' });
  }
});

// RESET PASSWORD: Step 2 — Verify OTP and reset password
router.post('/reset-password', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { otp, newPassword } = req.body;

    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: 'Email, OTP, and new password are required.' });
    if (newPassword.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });

    const record = await Otp.findOne({ email, purpose: 'password_reset' });
    if (!record) return res.status(400).json({ message: 'No pending password reset found. Please request again.' });
    if (new Date() > record.expiresAt) {
      await Otp.deleteOne({ _id: record._id });
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }
    if (record.otp !== otp.toString().trim())
      return res.status(400).json({ message: 'Invalid OTP. Please check and try again.' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate({ email }, { password: hashedPassword });
    await Otp.deleteOne({ _id: record._id });

    res.json({ message: 'Password reset successfully. You can now login with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(400).json({ message: 'Invalid credentials' });
    res.json({
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, grade: user.grade, role: user.role, targetHours: user.targetHours, avatar: user.avatar }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  res.json({ user: req.user });
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, grade, targetHours } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, grade, targetHours }, { new: true }).select('-password');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
