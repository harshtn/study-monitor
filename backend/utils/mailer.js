const nodemailer = require('nodemailer');

// Lazy transporter — created on first use so dotenv has time to load.
// Gmail App Password must be set in .env as EMAIL_PASS (spaces in the
// 16-char key are fine; Gmail accepts both formats).
let _transporter = null;
const getTransporter = () => {
  if (_transporter) return _transporter;

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error(
      'EMAIL_USER or EMAIL_PASS is not set in .env. ' +
      'Create a Gmail App Password at: Google Account → Security → 2-Step Verification → App Passwords'
    );
  }

  _transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS.replace(/\s/g, '') // strip spaces from App Password
    }
  });

  // Verify credentials once — logs a warning instead of crashing the server.
  _transporter.verify().catch(err => {
    console.warn('⚠️  Mailer credential check failed:', err.message);
    _transporter = null; // reset so next call retries
  });

  return _transporter;
};

/**
 * Send OTP email to the user
 * @param {string} toEmail - recipient email
 * @param {string} otp - 6-digit OTP
 * @param {string} name - recipient name (for personalisation)
 */
const sendOtpEmail = async (toEmail, otp, name) => {
  const transporter = getTransporter();
  const mailOptions = {
    from: `"StudyPulse" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Your StudyPulse Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;
                  border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #6c63ff 0%, #4f46e5 100%);
                    padding: 32px 24px; text-align: center;">
          <h1 style="color: #fff; margin: 0; font-size: 24px; letter-spacing: 1px;">
            ⚡ StudyPulse
          </h1>
          <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">
            Email Verification
          </p>
        </div>

        <!-- Body -->
        <div style="padding: 32px 24px; background: #ffffff;">
          <p style="color: #374151; font-size: 16px; margin-top: 0;">
            Hi <strong>${name}</strong>,
          </p>
          <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
            Use the verification code below to complete your account setup.
            This code expires in <strong>10 minutes</strong>.
          </p>

          <!-- OTP Box -->
          <div style="background: #f3f4f6; border-radius: 10px; padding: 24px;
                      text-align: center; margin: 24px 0;">
            <p style="margin: 0 0 8px; color: #6b7280; font-size: 12px; text-transform: uppercase;
                      letter-spacing: 1px;">Your verification code</p>
            <span style="font-size: 40px; font-weight: 800; letter-spacing: 12px;
                         color: #4f46e5; font-family: monospace;">${otp}</span>
          </div>

          <p style="color: #9ca3af; font-size: 12px; line-height: 1.6;">
            If you didn't request this, please ignore this email. Someone may have typed
            your email address by mistake.
          </p>
        </div>

        <!-- Footer -->
        <div style="background: #f9fafb; padding: 16px 24px; text-align: center;
                    border-top: 1px solid #e5e7eb;">
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            &copy; ${new Date().getFullYear()} StudyPulse. All rights reserved.
          </p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOtpEmail };
