const express = require('express');
const bcrypt = require('bcryptjs');
const Registration = require('../models/RegistrationModel');
const { requireCustomer } = require('../middleware/customerAuth');

const router = express.Router();
const requiredFields = ['fullName', 'email', 'phone', 'nationality', 'dob', 'gender', 'country', 'address', 'zip', 'city', 'emergencyContact', 'emergencyPhone', 'password'];

router.post('/registration', async (req, res) => {
  const missing = requiredFields.filter(field => !String(req.body[field] || '').trim());
  if (missing.length) return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}.` });
  const email = String(req.body.email).trim().toLowerCase();
  const password = String(req.body.password);
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' });
  try {
    const existing = await Registration.exists({ email });
    if (existing) return res.status(409).json({ message: 'An account with this email already exists.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await Registration.create({
      ...req.body,
      email,
      passport: String(req.body.passport || '').trim(),
      password: passwordHash
    });
    res.status(201).json({ message: 'Registration successful. You can now sign in.', userId: user._id });
  } catch (error) {
    console.error('Customer registration error:', error.message);
    res.status(error.code === 11000 ? 409 : 400).json({ message: error.code === 11000 ? 'An account with this email already exists.' : 'Could not create the customer account.' });
  }
});

router.post('/check', requireCustomer, async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ message: 'Email is required.' });
  if (email !== req.customer.email) return res.status(403).json({ message: 'You can only check your own account.' });
  try {
    const registered = Boolean(await Registration.exists({ email }));
    res.json({ registered });
  } catch (error) {
    res.status(500).json({ message: 'Could not check account status.' });
  }
});

router.post('/checker', requireCustomer, async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ message: 'Email is required.' });
  if (email !== req.customer.email) return res.status(403).json({ message: 'You can only check your own account.' });
  try {
    res.json({ registered: Boolean(await Registration.exists({ email })) });
  } catch (error) {
    res.status(500).json({ message: 'Could not check account status.' });
  }
});

module.exports = router;
