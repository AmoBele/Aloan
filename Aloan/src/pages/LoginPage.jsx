import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE, clearAdminToken, setAdminToken } from '../config/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const reset = () => {
      clearAdminToken();
      setPassword('');
      setErrorMsg('');
      setSubmitting(false);
    };
    reset();
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.success && result.token) {
        setAdminToken(result.token);
        navigate('/admin');
        return;
      }

      setErrorMsg(result.error || 'Invalid username or password.');
    } catch {
      setErrorMsg('Could not reach authentication server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-container">
        <div className="logo-area">
          <img src="/images/logo-dark.png" alt="Aloan Logo" />
          <h2>Admin Portal</h2>
          <p>Sign in to manage loans</p>
        </div>

        {errorMsg && <div className="error-message">{errorMsg}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              className="form-control"
              placeholder="Enter username"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className="form-control"
              placeholder="Enter password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-login" disabled={submitting}>
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          className="btn-demo"
          onClick={() => navigate('/admin?demo=true')}
        >
          Try Safe Demo Mode (Sample Data)
        </button>
        <p className="demo-hint">
          Explore the admin dashboard safely using fake sample data—no confidential student details.
        </p>

        <Link to="/" className="back-link">← Return to Website</Link>
      </div>
    </div>
  );
}
