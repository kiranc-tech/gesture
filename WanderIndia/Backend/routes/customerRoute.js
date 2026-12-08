const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Registration = require('../models/RegistrationModel');
const Booking = require('../models/bookingModel');
const TourPackage = require('../models/TourPackage');
const { getSecret, requireCustomer } = require('../middleware/customerAuth');

const router = express.Router();
const publicProfile = user => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  nationality: user.nationality,
  country: user.country,
  city: user.city,
  createdAt: user.createdAt
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
  try {
    const user = await Registration.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'JWT_SECRET is not configured.' });
    const token = jwt.sign({ sub: user._id.toString(), role: 'customer', email: user.email }, getSecret(), { expiresIn: '8h' });
    res.json({ token, expiresIn: '8h', user: publicProfile(user) });
  } catch (error) {
    console.error('Customer login error:', error.message);
    res.status(500).json({ message: 'Could not sign in.' });
  }
});

router.post('/logout', requireCustomer, (req, res) => {
  res.json({ message: 'Signed out. Remove the session token from the client.' });
});

router.get('/me', requireCustomer, async (req, res) => {
  try {
    const user = await Registration.findById(req.customer.sub).select('-password');
    if (!user) return res.status(404).json({ message: 'Customer account not found.' });
    res.json({ user: publicProfile(user) });
  } catch (error) {
    res.status(500).json({ message: 'Could not load your profile.' });
  }
});

router.get('/bookings', requireCustomer, async (req, res) => {
  try {
    const bookings = await Booking.find({ customerId: req.customer.sub }).sort({ createdAt: -1 }).lean();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Could not load your bookings.' });
  }
});

router.get('/wishlist', requireCustomer, async (req, res) => {
  try {
    const user = await Registration.findById(req.customer.sub).populate({
      path: 'wishlist',
      match: { active: true },
      select: 'title region category duration price image description'
    }).lean();
    if (!user) return res.status(404).json({ message: 'Customer account not found.' });
    res.json(user.wishlist || []);
  } catch (error) {
    console.error('Customer wishlist load error:', error.message);
    res.status(500).json({ message: 'Could not load your saved trips.' });
  }
});

router.post('/wishlist/:packageId', requireCustomer, async (req, res) => {
  try {
    const packageItem = await TourPackage.findOne({ _id: req.params.packageId, active: true }).select('_id');
    if (!packageItem) return res.status(404).json({ message: 'Package not found.' });
    const user = await Registration.findByIdAndUpdate(
      req.customer.sub,
      { $addToSet: { wishlist: packageItem._id } },
      { new: true }
    ).populate({ path: 'wishlist', match: { active: true }, select: 'title region category duration price image description' }).lean();
    if (!user) return res.status(404).json({ message: 'Customer account not found.' });
    res.json(user.wishlist || []);
  } catch (error) {
    console.error('Customer wishlist save error:', error.message);
    res.status(400).json({ message: 'Could not save this trip.' });
  }
});

router.delete('/wishlist/:packageId', requireCustomer, async (req, res) => {
  try {
    const user = await Registration.findByIdAndUpdate(
      req.customer.sub,
      { $pull: { wishlist: req.params.packageId } },
      { new: true }
    ).populate({ path: 'wishlist', match: { active: true }, select: 'title region category duration price image description' }).lean();
    if (!user) return res.status(404).json({ message: 'Customer account not found.' });
    res.json(user.wishlist || []);
  } catch (error) {
    console.error('Customer wishlist removal error:', error.message);
    res.status(400).json({ message: 'Could not remove this trip.' });
  }
});

module.exports = router;
