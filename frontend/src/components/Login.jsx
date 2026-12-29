import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import { toast } from 'react-toastify';
import ThemeToggle from './ThemeToggle';
import api, { getErrorMessage } from '../utils/api';
import './Login.css';

const Login = ({ onSubmit, onSwitchMode, theme, onToggleTheme }) => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('email')));
  const [formData, setFormData] = useState(() => ({
    email: localStorage.getItem('email') || '',
    password: '',
  }));

  useEffect(() => {
    localStorage.removeItem('password');
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const startSession = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('userId', data.user.id);
    onSubmit?.(data.user);
  };

  const handleDemo = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/user/demo');
      startSession(data);
      toast.info('This is a private demo. It is deleted after a day.');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.post('/user/login', formData);

      if (rememberMe) {
        localStorage.setItem('email', formData.email);
      } else {
        localStorage.removeItem('email');
      }

      startSession(data);
      toast.success('Login successful!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchMode = () => {
    toast.dismiss();
    onSwitchMode?.();
  };

  return (
    <div className="login-page">
      <ThemeToggle theme={theme} onToggle={onToggleTheme} className="login-theme-toggle" />

      <main className="login-card">
        <div className="login-badge">
          <LogIn size={24} />
        </div>
        <h1 className="login-heading">Welcome back</h1>
        <p className="login-subheading">Sign in to continue to FocusFlow</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div>
            <label className="login-label" htmlFor="email">Email</label>
            <div className="login-field">
              <Mail className="login-field-icon" size={18} />
              <input
                id="email"
                name="email"
                type="email"
                className="login-input"
                placeholder="you@example.com"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="login-label" htmlFor="password">Password</label>
            <div className="login-field">
              <Lock className="login-field-icon" size={18} />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="login-input login-input-password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="login-eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <label className="login-remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember my email
          </label>

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Please wait...' : 'Log in'}
          </button>
          <button type="button" className="login-demo" disabled={loading} onClick={handleDemo}>
            Try the demo
          </button>
        </form>

        <p className="login-footer">
          Don't have an account?{' '}
          <button type="button" className="login-link" onClick={handleSwitchMode}>
            Sign up
          </button>
        </p>
      </main>
    </div>
  );
};

export default Login;
