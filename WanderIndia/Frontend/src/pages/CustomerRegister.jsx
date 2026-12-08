import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const fields = [['fullName', 'Full name'], ['email', 'Email'], ['phone', 'Phone'], ['nationality', 'Nationality'], ['passport', 'Passport number'], ['dob', 'Date of birth'], ['country', 'Country'], ['address', 'Address'], ['zip', 'ZIP code'], ['city', 'City'], ['emergencyContact', 'Emergency contact'], ['emergencyPhone', 'Emergency phone']];
const initial = fields.reduce((result, [name]) => ({ ...result, [name]: '' }), { gender: '', password: '', allergies: '' });

export default function CustomerRegister() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const submit = async event => {
    event.preventDefault();
    setError('');
    if (submitting) return;
    setSubmitting(true);
    try {
      await axios.post(`${API}/register/registration`, form);
      navigate('/login', { state: { registered: true } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  return <main className="wi-auth-page wi-register-page">
    <Link to="/" className="wi-auth-back">← Back to WanderIndia</Link>
    <div className="wi-auth-card wi-auth-card-wide">
      <Link to="/" className="wi-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span></span></Link>
      <div className="wi-eyebrow wi-eyebrow-dark">START YOUR JOURNEY</div>
      <h1>Create your account.</h1>
      <p>Your details are used to manage your account and booking requests. Passport information is optional.</p>
      {error && <p className="wi-form-error" role="alert">{error}</p>}
      <form className="wi-register-grid" onSubmit={submit}>
        {fields.map(([name, label]) => <label key={name}>{label}{name === 'passport' && <span> (optional)</span>}<input type={name === 'dob' ? 'date' : name === 'email' ? 'email' : name.includes('Phone') || name === 'phone' ? 'tel' : 'text'} required={name !== 'passport'} autoComplete={name === 'email' ? 'email' : name === 'fullName' ? 'name' : name === 'phone' || name === 'emergencyPhone' ? 'tel' : undefined} value={form[name]} onChange={event => setForm({ ...form, [name]: event.target.value })} /></label>)}
        <label>Gender<select required value={form.gender} onChange={event => setForm({ ...form, gender: event.target.value })}><option value="">Select</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select></label>
        <label>Password<input type="password" required minLength="8" autoComplete="new-password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /></label>
        <label className="wi-register-full">Allergies (optional)<textarea value={form.allergies} onChange={event => setForm({ ...form, allergies: event.target.value })} /></label>
        <button className="wi-primary-button wi-register-full" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'} <span>↗</span></button>
      </form>
      <p className="wi-auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
    </div>
    <p className="wi-auth-footnote">We only ask for the details needed to manage your account and travel plans.</p>
  </main>;
}
