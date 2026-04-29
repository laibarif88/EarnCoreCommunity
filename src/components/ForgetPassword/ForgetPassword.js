import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // To navigate after success
import './ForgetPassword.css';
import logo from '../../assets/bpblogo.png'; // Adjust the path to your logo file

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle email input
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  // Handle new password input
  const handleNewPasswordChange = (e) => {
    setNewPassword(e.target.value);
  };

  // Handle confirm password input
  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
  };

  // Handle form submission for new password reset
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    // Validate password and confirm password fields
    if (!newPassword || !confirmPassword) {
      setError('Please enter both password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/reset-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, new_password: newPassword, confirm_password: confirmPassword}),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMessage('Your password has been reset successfully. You will be redirected to login.');
        setTimeout(() => navigate('/'), 3000); // Redirect to login page
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-form">
        <img src={logo} alt="AIVILLE Logo" className="forgetpassword-logo" />
        <h2>Reset your password</h2>
        <p>Enter your email and new password</p>

        {error && <p className="error-message">{error}</p>}
        {successMessage && <p className="success-message">{successMessage}</p>}

        <form onSubmit={handlePasswordSubmit}>
          <input
            type="email"
            placeholder="Email"
            className="email-input"
            value={email}
            onChange={handleEmailChange}
            required
          />
          <input
            type="password"
            placeholder="New Password"
            className="email-input"
            value={newPassword}
            onChange={handleNewPasswordChange}
            required
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            className="email-input"
            value={confirmPassword}
            onChange={handleConfirmPasswordChange}
            required
          />
          <button type="submit" className="reset-password-btn" disabled={loading}>
            {loading ? 'Resetting...' : 'Reset my password'}
          </button>
        </form>

        <p className="signin-link">
          Remembered your password? <a href="/login">Sign in</a>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
