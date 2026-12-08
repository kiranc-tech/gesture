import React, { useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function CustomerLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const submit = async event => {
    event.preventDefault();
    setError('');
    if (submitting) return;
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API}/customer/login`, form);
      localStorage.setItem('wi_customer_token', data.token);
      localStorage.setItem('wi_customer_user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  return <main className="wi-auth-page">
    <Link to="/" className="wi-auth-back">← Back to WanderIndia</Link>
    <div className="wi-auth-card">
      <Link to="/" className="wi-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span></span></Link>
      <div className="wi-eyebrow wi-eyebrow-dark">YOUR JOURNEY, TOGETHER</div>
      <h1>Welcome back.</h1>
      <p>Sign in to see your booking requests and keep your travel details together.</p>
      {location.state?.registered && <p className="wi-form-success" role="status">Your account is ready. Sign in to continue.</p>}
      {error && <p className="wi-form-error" role="alert">{error}</p>}
      <form className="wi-auth-form" onSubmit={submit}>
        <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label>
        <label>Password<input type="password" required autoComplete="current-password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /></label>
        <button className="wi-primary-button" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'} <span>↗</span></button>
      </form>
      <p className="wi-auth-switch">New to WanderIndia? <Link to="/register">Create an account</Link></p>
    </div>
    <p className="wi-auth-footnote">Your account details are private and used to manage your WanderIndia bookings.</p>
  </main>;
}
