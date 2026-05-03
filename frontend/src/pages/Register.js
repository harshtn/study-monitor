import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

export default function Register() {
  const [step, setStep] = useState('form');            // 'form' | 'otp'
  const [form, setForm] = useState({ name: '', email: '', password: '', grade: '' });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef([]);
  const { loginWithData } = useAuth();
  const navigate = useNavigate();

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  // ── STEP 1: Submit registration form → request OTP ──
  const submitForm = async e => {
    e.preventDefault();
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    // Normalise email to lowercase so OTP record lookup always matches
    const normalisedForm = { ...form, email: form.email.trim().toLowerCase() };
    setForm(normalisedForm);
    setError(''); setLoading(true);
    try {
      await axios.post('/api/auth/register', normalisedForm);
      setStep('otp');
      setCountdown(60);
      setInfo(`OTP sent to ${normalisedForm.email}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally { setLoading(false); }
  };

  // ── STEP 2: Handle OTP digit input ──
  const handleOtpChange = (index, value) => {
    const val = value.replace(/\D/, '');
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    if (val && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0)
      inputRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpPaste = e => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  // ── STEP 2: Verify OTP ──
  const verifyOtp = async e => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { setError('Please enter all 6 digits.'); return; }
    setError(''); setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/verify-otp', { email: form.email, otp: code });
      // FIX: update AuthContext state (token + user) so PrivateRoute lets us through.
      // Previously, only localStorage was updated but the React state stayed null,
      // causing PrivateRoute to redirect back to /login immediately after navigate.
      loginWithData(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally { setLoading(false); }
  };

  // ── Resend OTP ──
  const resendOtp = async () => {
    if (countdown > 0) return;
    setError(''); setInfo('');
    try {
      await axios.post('/api/auth/resend-otp', { email: form.email });
      setCountdown(60);
      setInfo('A new OTP has been sent to your email.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-grid" />
      <div className="auth-glow" />
      <div className="auth-card">

        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">⚡</div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>
            Study<span style={{ color: 'var(--accent)' }}>Pulse</span>
          </span>
        </div>

        {step === 'form' ? (
          <>
            <h1 className="auth-title">Create account</h1>
            <p className="auth-subtitle">Start monitoring your study habits today</p>

            {error && <div className="error-msg" style={{ marginBottom: 16 }}>{error}</div>}

            <form className="auth-form" onSubmit={submitForm}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input name="name" className="form-input" placeholder="Harsh Patel"
                  value={form.name} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input name="email" type="email" className="form-input" placeholder="you@example.com"
                  value={form.email} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Grade / Year</label>
                <input name="grade" className="form-input" placeholder="e.g. 12th Grade, 2nd Year B.Tech"
                  value={form.grade} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input name="password" type="password" className="form-input" placeholder="Min 6 characters"
                  value={form.password} onChange={handle} required />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}
                style={{ justifyContent: 'center', marginTop: 4 }}>
                {loading ? 'Sending OTP...' : 'Continue'}
              </button>
            </form>

            <div className="auth-footer">
              Already have an account? <Link to="/login">Sign in</Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="auth-title">Verify your email</h1>
            <p className="auth-subtitle">
              We sent a 6-digit code to<br />
              <strong style={{ color: 'var(--text-primary)' }}>{form.email}</strong>
            </p>

            {error && <div className="error-msg" style={{ marginBottom: 16 }}>{error}</div>}
            {info  && <div style={{ background: 'rgba(99,179,237,0.12)', border: '1px solid rgba(99,179,237,0.3)',
                                   color: '#63b3ed', borderRadius: 8, padding: '10px 14px',
                                   fontSize: 13, marginBottom: 16 }}>{info}</div>}

            <form className="auth-form" onSubmit={verifyOtp}>
              {/* OTP digit boxes */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 24 }}
                   onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => inputRefs.current[i] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(i, e)}
                    style={{
                      width: 48, height: 56, textAlign: 'center', fontSize: 22, fontWeight: 700,
                      fontFamily: 'monospace', borderRadius: 10,
                      border: `2px solid ${digit ? 'var(--accent)' : 'var(--border)'}`,
                      background: 'var(--surface)', color: 'var(--text-primary)',
                      outline: 'none', transition: 'border-color 0.2s',
                      caretColor: 'transparent'
                    }}
                    autoFocus={i === 0}
                  />
                ))}
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}
                style={{ justifyContent: 'center' }}>
                {loading ? 'Verifying...' : 'Verify & Create Account'}
              </button>
            </form>

            {/* Resend + change email */}
            <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
              Didn't receive it?{' '}
              <button onClick={resendOtp} disabled={countdown > 0}
                style={{ background: 'none', border: 'none', cursor: countdown > 0 ? 'default' : 'pointer',
                         color: countdown > 0 ? 'var(--text-muted)' : 'var(--accent)', fontWeight: 600,
                         fontSize: 13, padding: 0 }}>
                {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
              </button>
            </div>

            <div style={{ marginTop: 12, textAlign: 'center', fontSize: 13 }}>
              <button onClick={() => { setStep('form'); setError(''); setOtp(['','','','','','']); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer',
                         color: 'var(--text-muted)', fontSize: 13 }}>
                ← Change email address
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
