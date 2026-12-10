const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const Booking = require('../models/bookingModel');
const PaymentTransaction = require('../models/PaymentTransaction');
const PaymentWebhookEvent = require('../models/PaymentWebhookEvent');
const Registration = require('../models/RegistrationModel');
const TourPackage = require('../models/TourPackage');
const { requireCustomer } = require('../middleware/customerAuth');
const { createGatewayOrder, getGatewayConfiguration, getWebhookSecret, verifyWebhookSignature } = require('../services/paymentGateway');
const { getPaymentStateChange, validatePaymentEvent } = require('../services/paymentState');
const { getDemoPaymentUpdate } = require('../services/demoPayment');

const router = express.Router();

router.post('/webhooks/upi', async (req, res) => {
  const payload = req.body;
  const data = payload?.data;
  const mode = data?.environment;
  let webhookSecret;
  try {
    webhookSecret = getWebhookSecret(mode);
  } catch (error) {
    console.error('Payment webhook configuration error:', error.message);
    return res.status(503).json({ message: 'Payment webhook is not configured.' });
  }
  const eventId = payload?.event_id;
  const headerEventId = req.get('X-Event-Id');
  if (!verifyWebhookSignature(req.get('X-Signature'), req.rawBody, webhookSecret) ||
      typeof eventId !== 'string' || eventId.length > 200 ||
      (headerEventId && headerEventId !== eventId)) {
    return res.status(401).json({ message: 'Payment webhook signature is invalid.' });
  }
  if (!['order.paid', 'order.failed', 'order.expired', 'order.timeout', 'order.pending', 'order.under_review'].includes(payload.event) ||
      !data?.order_id || !Number.isFinite(Number(data.amount)) || data.currency !== 'INR' ||
      !Number.isInteger(payload.event_sequence) || payload.event_sequence < 1) {
    return res.status(400).json({ message: 'Payment event data is incomplete or unsupported.' });
  }

  try {
    const booking = await Booking.findOne({ gatewayOrderId: data.order_id });
    if (!booking) return res.status(404).json({ message: 'Payment order was not found.' });
    try {
      validatePaymentEvent(booking, payload);
    } catch (error) {
      return res.status(400).json({ message: 'Payment order amount or environment does not match.' });
    }

    let storedEvent;
    try {
      storedEvent = await PaymentWebhookEvent.create({
        eventId,
        orderId: data.order_id,
        sequence: payload.event_sequence
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      storedEvent = await PaymentWebhookEvent.findOne({ eventId });
      if (!storedEvent) throw error;
      if (storedEvent.state === 'processed') return res.status(200).json({ received: true, duplicate: true });
    }
    if (storedEvent.orderId !== data.order_id || storedEvent.sequence !== payload.event_sequence) {
      return res.status(409).json({ message: 'Payment event identifier was reused with different data.' });
    }

    const change = getPaymentStateChange(booking, payload.event, payload.event_sequence);
    if (change.ignored) {
      if (booking.paidGatewayEventId === eventId) {
        await PaymentTransaction.updateOne(
          { gatewayEventId: eventId },
          {
            $setOnInsert: {
              bookingId: booking._id,
              amount: booking.amount,
              currency: booking.currency,
              method: 'online',
              reference: data.order_id,
              gatewayEventId: eventId,
              note: 'Verified UPI gateway payment',
              recordedBy: 'upi-gateway-webhook'
            }
          },
          { upsert: true, runValidators: true }
        );
      }
      storedEvent.state = 'processed';
      await storedEvent.save();
      return res.status(200).json({ received: true, ignored: true });
    }

    const updated = await Booking.findOneAndUpdate(
      { _id: booking._id, gatewayEventSequence: { $lt: payload.event_sequence }, paymentStatus: { $ne: 'Paid' } },
      {
        $set: {
          paymentStatus: change.paymentStatus,
          bookingStatus: change.bookingStatus,
          amountPaid: change.amountPaid,
          gatewayEventSequence: change.gatewayEventSequence,
          ...(change.paymentStatus === 'Paid' ? { paidGatewayEventId: eventId } : {})
        }
      },
      { new: true, runValidators: true }
    );
    const current = updated || await Booking.findById(booking._id);
    if (!current) return res.status(404).json({ message: 'Booking was not found.' });

    if (current.paidGatewayEventId === eventId) {
      await PaymentTransaction.updateOne(
        { gatewayEventId: eventId },
        {
          $setOnInsert: {
            bookingId: current._id,
            amount: current.amount,
            currency: current.currency,
            method: 'online',
            reference: data.order_id,
            gatewayEventId: eventId,
            note: 'Verified UPI gateway payment',
            recordedBy: 'upi-gateway-webhook'
          }
        },
        { upsert: true, runValidators: true }
      );
    }
    storedEvent.state = 'processed';
    await storedEvent.save();
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Payment webhook processing error:', error.message);
    return res.status(500).json({ message: 'Payment event could not be processed; the gateway may retry it.' });
  }
});

router.post('/', requireCustomer, async (req, res) => {
  const { first_name, last_name, date, tickets, packageId, phone } = req.body;
  const travellerCount = Number(tickets);
  const travelDate = new Date(date);
  if (!first_name || !last_name || !date || Number.isNaN(travelDate.getTime()) ||
      travelDate < new Date(new Date().setHours(0, 0, 0, 0)) ||
      !Number.isInteger(travellerCount) || travellerCount < 1 || travellerCount > 20 ||
      !mongoose.isValidObjectId(packageId)) {
    return res.status(400).json({ message: 'Please provide a valid package, travel date and traveller count.' });
  }
  const demoMode = process.env.PAYMENT_MODE === 'demo';
  let gateway;
  if (!demoMode) {
    try {
      gateway = getGatewayConfiguration();
    } catch (error) {
      return res.status(503).json({ message: 'Online payment is not configured yet. Please try again later.' });
    }
  }
  try {
    const [customer, packageItem] = await Promise.all([
      Registration.findById(req.customer.sub).select('email'),
      TourPackage.findOne({ _id: packageId, active: true }).select('title price')
    ]);
    if (!customer) return res.status(401).json({ message: 'Customer account not found. Sign in again.' });
    if (!packageItem) return res.status(404).json({ message: 'This tour package is no longer available.' });
    const amount = Math.round(Number(packageItem.price) * travellerCount * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'This package cannot be booked online at its current price.' });
    }
    const booking = await Booking.create({
      customerId: customer._id,
      first_name: String(first_name).trim(),
      last_name: String(last_name).trim(),
      email: customer.email,
      phone: String(phone || '').trim(),
      date: travelDate,
      tickets: travellerCount,
      destination: packageItem.title,
      amount,
      currency: 'INR',
      tx_ref: `WI-${crypto.randomUUID()}`,
      paymentStatus: 'Pending',
      bookingStatus: 'Pending',
      bookingSource: 'online',
      gatewayEnvironment: demoMode ? 'demo' : gateway.mode
    });

    if (demoMode) {
      return res.status(201).json({
        message: 'Demo booking created. No money has been charged.',
        bookingId: booking._id,
        checkoutUrl: `/payment/return?demo=1&tx_ref=${encodeURIComponent(booking.tx_ref)}`,
        amount: booking.amount,
        currency: booking.currency
      });
    }

    try {
      const order = await createGatewayOrder(booking);
      booking.gatewayOrderId = order.orderId;
      booking.checkoutUrl = order.paymentUrl;
      booking.paymentStatus = 'Processing';
      await booking.save();
      return res.status(201).json({
        message: 'Booking created. Continue to secure checkout to complete your reservation.',
        bookingId: booking._id,
        checkoutUrl: order.paymentUrl,
        amount: booking.amount,
        currency: booking.currency
      });
    } catch (error) {
      booking.paymentStatus = 'Failed';
      await booking.save();
      console.error('Payment checkout initialization failed:', error.message);
      return res.status(502).json({
        message: 'We could not start payment. You have not been charged; please try again.',
        bookingId: booking._id,
        paymentStatus: booking.paymentStatus
      });
    }
  } catch (error) {
    console.error('Booking create error:', error.message);
    return res.status(400).json({ message: error.code === 11000 ? 'This booking reference already exists. Please submit again.' : 'Could not create booking. Check the submitted details.' });
  }
});

router.post('/demo-payments/:txRef', requireCustomer, async (req, res) => {
  if (process.env.PAYMENT_MODE !== 'demo') {
    return res.status(404).json({ message: 'Demo payments are disabled.' });
  }
  try {
    const booking = await Booking.findOne({
      tx_ref: req.params.txRef,
      customerId: req.customer.sub
    });
    if (!booking) return res.status(404).json({ message: 'Booking was not found.' });

    let update;
    try {
      update = getDemoPaymentUpdate(booking);
    } catch (error) {
      return res.status(409).json({ message: error.message });
    }
    if (update) {
      Object.assign(booking, update);
      await booking.save();
    }
    res.json({
      message: 'Demo payment confirmed. No money was charged.',
      paymentStatus: booking.paymentStatus,
      bookingStatus: booking.bookingStatus,
      amount: booking.amount,
      currency: booking.currency,
      destination: booking.destination,
      tx_ref: booking.tx_ref,
      tickets: booking.tickets,
      date: booking.date
    });
  } catch (error) {
    console.error('Demo payment confirmation failed:', error.message);
    res.status(500).json({ message: 'Could not confirm demo payment.' });
  }
});

router.get('/payment-status/:txRef', requireCustomer, async (req, res) => {
  const txRef = String(req.params.txRef || '');
  if (!txRef.startsWith('WI-')) return res.status(400).json({ message: 'Invalid booking reference.' });
  try {
    const booking = await Booking.findOne({ tx_ref: txRef, customerId: req.customer.sub })
      .select('paymentStatus bookingStatus amount currency destination tx_ref tickets date gatewayEnvironment');
    if (!booking) return res.status(404).json({ message: 'Booking was not found.' });
    res.json({
      paymentStatus: booking.paymentStatus,
      bookingStatus: booking.bookingStatus,
      amount: booking.amount,
      currency: booking.currency,
      destination: booking.destination,
      tx_ref: booking.tx_ref,
      tickets: booking.tickets,
      date: booking.date,
      gatewayEnvironment: booking.gatewayEnvironment
    });
  } catch (error) {
    console.error('Payment status lookup error:', error.message);
    res.status(500).json({ message: 'Could not check payment status.' });
  }
});

module.exports = router;
