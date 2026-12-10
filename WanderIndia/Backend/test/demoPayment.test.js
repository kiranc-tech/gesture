const test = require('node:test');
const assert = require('node:assert/strict');
const { getDemoPaymentUpdate } = require('../services/demoPayment');

test('demo payment confirms the booking without recording paid money', () => {
  assert.deepEqual(getDemoPaymentUpdate({
    gatewayEnvironment: 'demo',
    paymentStatus: 'Pending',
    bookingStatus: 'Pending'
  }), {
    paymentStatus: 'Demo',
    bookingStatus: 'Confirmed',
    amountPaid: 0
  });
});

test('demo payment confirmation is idempotent', () => {
  assert.equal(getDemoPaymentUpdate({
    gatewayEnvironment: 'demo',
    paymentStatus: 'Demo',
    bookingStatus: 'Confirmed'
  }), null);
});

test('demo payment cannot confirm a real gateway booking or a failed booking', () => {
  assert.throws(() => getDemoPaymentUpdate({
    gatewayEnvironment: 'live',
    paymentStatus: 'Pending',
    bookingStatus: 'Pending'
  }), /not a demo payment/);
  assert.throws(() => getDemoPaymentUpdate({
    gatewayEnvironment: 'demo',
    paymentStatus: 'Failed',
    bookingStatus: 'Pending'
  }), /Only pending demo bookings/);
});
