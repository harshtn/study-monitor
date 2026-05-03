# Forgot Password Feature Implementation

## Overview
A complete "Forgot Password" functionality has been added with OTP verification. Users can now reset their password through a secure two-step process.

## Changes Made

### Backend Changes

#### 1. **OTP Model Update** (`backend/models/Otp.js`)
- Added `purpose` field to distinguish between registration and password reset OTPs
- Values: `'registration'` (default) or `'password_reset'`
- Ensures OTPs for registration and password reset don't conflict

#### 2. **Auth Routes** (`backend/routes/auth.js`)

**New Endpoints:**

##### `POST /api/auth/forgot-password`
- **Purpose**: Request OTP for password reset
- **Request Body**:
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Response**: 
  - Success (200): OTP sent to email
  - Error (400): No account found with this email
- **Process**: 
  1. Validates user exists
  2. Generates 6-digit OTP
  3. Stores OTP with purpose='password_reset' 
  4. Sends OTP via email

##### `POST /api/auth/reset-password`
- **Purpose**: Verify OTP and reset password
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "otp": "123456",
    "newPassword": "newPassword123"
  }
  ```
- **Response**:
  - Success (200): Password reset successfully
  - Error (400): Invalid/expired OTP or validation errors
- **Validations**:
  1. OTP must exist and match
  2. OTP must not be expired (10 minutes)
  3. Password must be at least 6 characters
  4. Password is hashed before saving

**Updated Endpoints:**

- `/api/auth/register`: Now explicitly sets `purpose: 'registration'`
- `/api/auth/verify-otp`: Only accepts registration OTPs
- `/api/auth/resend-otp`: Only works with registration OTPs

### Frontend Changes

#### 1. **Login Page Update** (`frontend/src/pages/Login.js`)
- Added "Forgot password?" link below the login form
- Links to `/forgot-password` route
- Styled to match the auth UI theme

#### 2. **New ForgotPassword Component** (`frontend/src/pages/ForgotPassword.js`)
- **Two-step process**:
  - **Step 1**: Enter email and request OTP
  - **Step 2**: Enter OTP and new password with confirmation
- **Features**:
  - Real-time validation
  - Password match confirmation
  - OTP resend with 30-second cooldown timer
  - Error and success messaging
  - Auto-redirect to login after successful reset

#### 3. **App Routes Update** (`frontend/src/App.js`)
- Added import for `ForgotPassword` component
- Added `/forgot-password` route as a public route
- Route accessible only to unauthenticated users

## User Flow

### Forgot Password Flow:
1. User clicks "Forgot password?" on login page
2. Enters email address and clicks "Send OTP"
3. Backend validates user exists and sends OTP to email
4. User enters OTP and new password
5. Backend verifies OTP and updates password
6. User is redirected to login page
7. User can now login with new credentials

## Security Considerations

✅ **Implemented:**
- OTP expires after 10 minutes
- 6-digit OTP (1 million combinations)
- Passwords hashed with bcrypt before storage
- Email verification required
- Purpose field prevents OTP reuse across flows
- Password length validation (minimum 6 characters)

## API Error Handling

- `400 Bad Request`: 
  - Missing required fields
  - Invalid/expired OTP
  - Passwords don't match
  - No account found
  - Password too short

- `500 Internal Server Error`:
  - Email configuration issues
  - Database errors

## Testing Checklist

- [ ] Test forgot password request with valid email
- [ ] Test OTP verification with correct OTP
- [ ] Test OTP expiration (wait 10+ minutes)
- [ ] Test invalid OTP
- [ ] Test password mismatch
- [ ] Test password too short (< 6 characters)
- [ ] Test resend OTP functionality
- [ ] Test login with new password
- [ ] Verify registration still works (separate purpose)
- [ ] Test with non-existent email

## Environment Variables Required

Ensure these are set in `.env`:
```
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-app-password
JWT_SECRET=your-secret-key
```

## Files Modified

1. `backend/models/Otp.js`
2. `backend/routes/auth.js`
3. `frontend/src/pages/Login.js`
4. `frontend/src/pages/ForgotPassword.js` (NEW)
5. `frontend/src/App.js`
