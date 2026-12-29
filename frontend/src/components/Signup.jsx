import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import { toast } from 'react-toastify';
import ThemeToggle from './ThemeToggle';
import api, { getErrorMessage } from '../utils/api';
import './Login.css';

const INITIAL_FORM = { name: "", email: "", password: "" };

const SignUp = ({ onSubmit, onSwitchMode, theme, onToggleTheme }) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.post('/user/register', formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.user.id);
      toast.success('Signed up successfully!');
      onSubmit?.(data.user);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
          <UserPlus size={24} />
        </div>
        <h1 className="login-heading">Create your account</h1>
        <p className="login-subheading">Sign up to start using FocusFlow</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div>
            <label className="login-label" htmlFor="name">Full name</label>
            <div className="login-field">
              <User className="login-field-icon" size={18} />
              <input
                id="name"
                name="name"
                type="text"
                className="login-input"
                placeholder="Your name"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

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
                placeholder="Create a password"
                autoComplete="new-password"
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

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Signing up...' : 'Sign up'}
          </button>
        </form>

        <p className="login-footer">
          Already have an account?{' '}
          <button type="button" className="login-link" onClick={handleSwitchMode}>
            Log in
          </button>
        </p>
      </main>
    </div>
  );
};

export default SignUp;
