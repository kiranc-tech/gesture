const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { getPaymentStateChange, validatePaymentEvent } = require('../services/paymentState');
const axios = require('axios');
const { createGatewayOrder, getGatewayConfiguration, verifyWebhookSignature } = require('../services/paymentGateway');

const pendingBooking = {
  amount: 1250,
  amountPaid: 0,
  bookingStatus: 'Pending',
  paymentStatus: 'Processing',
  gatewayEnvironment: 'sandbox',
  gatewayEventSequence: 0,
  gatewayOrderId: 'ORD123'
};

test('verified payment marks payment Paid and booking Confirmed', () => {
  assert.deepEqual(getPaymentStateChange(pendingBooking, 'order.paid', 1), {
    ignored: false,
    paymentStatus: 'Paid',
    bookingStatus: 'Confirmed',
    amountPaid: 1250,
    gatewayEventSequence: 1
  });
});

test('failed payment does not confirm the booking or record money', () => {
  assert.deepEqual(getPaymentStateChange(pendingBooking, 'order.failed', 1), {
    ignored: false,
    paymentStatus: 'Failed',
    bookingStatus: 'Pending',
    amountPaid: 0,
    gatewayEventSequence: 1
  });
});

test('expired payment leaves the booking unconfirmed', () => {
  const result = getPaymentStateChange(pendingBooking, 'order.expired', 1);
  assert.equal(result.paymentStatus, 'Expired');
  assert.equal(result.bookingStatus, 'Pending');
  assert.equal(result.amountPaid, 0);
});

test('pending and manual-review gateway states do not confirm a booking', () => {
  for (const [event, status] of [['order.pending', 'Processing'], ['order.under_review', 'Processing']]) {
    const result = getPaymentStateChange(pendingBooking, event, 1);
    assert.equal(result.paymentStatus, status);
    assert.equal(result.bookingStatus, 'Pending');
    assert.equal(result.amountPaid, 0);
  }
});

test('duplicate or older event sequence cannot change payment status', () => {
  const booking = { ...pendingBooking, gatewayEventSequence: 2 };
  assert.deepEqual(getPaymentStateChange(booking, 'order.failed', 2), { ignored: true });
  assert.deepEqual(getPaymentStateChange(booking, 'order.expired', 1), { ignored: true });
});

test('late non-paid event cannot undo a verified payment', () => {
  const booking = { ...pendingBooking, paymentStatus: 'Paid', bookingStatus: 'Confirmed' };
  assert.deepEqual(getPaymentStateChange(booking, 'order.expired', 3), { ignored: true });
});

test('a late successful payment does not reactivate an already cancelled booking', () => {
  const booking = { ...pendingBooking, bookingStatus: 'Cancelled', paymentStatus: 'Cancelled' };
  const result = getPaymentStateChange(booking, 'order.paid', 1);
  assert.equal(result.paymentStatus, 'Paid');
  assert.equal(result.bookingStatus, 'Cancelled');
  assert.equal(result.amountPaid, 1250);
});

test('unsupported payment event is rejected', () => {
  assert.throws(() => getPaymentStateChange(pendingBooking, 'order.unknown', 1), /Unsupported payment event/);
});

test('gateway event must match the order, currency, amount and environment', () => {
  const validEvent = {
    event: 'order.paid',
    data: { order_id: 'ORD123', amount: '1250.00', currency: 'INR', environment: 'sandbox', status: 'paid' }
  };
  assert.equal(validatePaymentEvent(pendingBooking, validEvent), true);
  for (const data of [
    { ...validEvent.data, order_id: 'OTHER' },
    { ...validEvent.data, amount: '1.00' },
    { ...validEvent.data, currency: 'USD' },
    { ...validEvent.data, environment: 'live' }
  ]) {
    assert.throws(() => validatePaymentEvent(pendingBooking, { ...validEvent, data }));
  }
  assert.throws(() => validatePaymentEvent(pendingBooking, { ...validEvent, data: { ...validEvent.data, status: 'failed' } }));
});

test('signed webhook is accepted only with valid, recent timestamped signature', () => {
  const secret = 'sandbox-secret-for-tests';
  const body = Buffer.from('{"event":"order.paid"}');
  const timestamp = Math.floor(Date.now() / 1000);
  const digest = crypto.createHmac('sha256', secret).update(`${timestamp}.`).update(body).digest('hex');
  assert.equal(verifyWebhookSignature(`t=${timestamp},v1=${digest}`, body, secret), true);
  assert.equal(verifyWebhookSignature(`t=${timestamp},v1=${digest}`, body, 'wrong-secret'), false);
  assert.equal(verifyWebhookSignature('invalid', body, secret), false);
  const expiredTimestamp = timestamp - 301;
  const expiredDigest = crypto.createHmac('sha256', secret).update(`${expiredTimestamp}.`).update(body).digest('hex');
  assert.equal(verifyWebhookSignature(`t=${expiredTimestamp},v1=${expiredDigest}`, body, secret), false);
});

test('checkout refuses to run when gateway secrets are missing', () => {
  assert.throws(() => getGatewayConfiguration({ UPI_GATEWAY_ENVIRONMENT: 'sandbox' }), /credentials/);
});

test('checkout creates an INR order with a trusted return URL', async () => {
  const originalPost = axios.post;
  const environment = {
    UPI_GATEWAY_URL: 'https://gateway.example',
    UPI_GATEWAY_ENVIRONMENT: 'sandbox',
    UPI_GATEWAY_SANDBOX_API_KEY: 'test-key',
    UPI_GATEWAY_SANDBOX_API_SECRET: 'test-secret',
    UPI_GATEWAY_SANDBOX_WEBHOOK_SECRET: 'test-webhook-secret',
    PAYMENT_RETURN_URL: 'https://wanderindia.example'
  };
  let request;
  axios.post = async (url, payload, options) => {
    request = { url, payload, options };
    return {
      data: {
        success: true,
        data: {
          order_id: 'ORD123',
          amount: '1250.00',
          currency: 'INR',
          environment: 'sandbox',
          payment_url: 'https://gateway.example/pay/ORD123'
        }
      }
    };
  };
  try {
    const result = await createGatewayOrder({ amount: 1250, tx_ref: 'WI-test-ref' }, environment);
    assert.deepEqual(result, { orderId: 'ORD123', paymentUrl: 'https://gateway.example/pay/ORD123' });
    assert.equal(request.url, 'https://gateway.example/api/v1/orders');
    assert.equal(request.payload.amount, 1250);
    assert.equal(request.payload.client_order_id, 'WI-test-ref');
    assert.match(request.payload.redirect_url, /^https:\/\/wanderindia\.example\/payment\/return\?/);
    assert.equal(request.options.headers['X-Api-Key'], 'test-key');
    assert.equal(request.options.headers['Idempotency-Key'], 'WI-test-ref');
  } finally {
    axios.post = originalPost;
  }
});

test('checkout accepts HTTP payment links only from a local gateway', async () => {
  const originalPost = axios.post;
  const environment = {
    UPI_GATEWAY_URL: 'http://localhost:8000',
    UPI_GATEWAY_ENVIRONMENT: 'sandbox',
    UPI_GATEWAY_SANDBOX_API_KEY: 'test-key',
    UPI_GATEWAY_SANDBOX_API_SECRET: 'test-secret',
    UPI_GATEWAY_SANDBOX_WEBHOOK_SECRET: 'test-webhook-secret'
  };
  axios.post = async () => ({
    data: {
      success: true,
      data: {
        order_id: 'ORD123',
        amount: '1250.00',
        currency: 'INR',
        environment: 'sandbox',
        payment_url: 'http://localhost:8000/pay/ORD123'
      }
    }
  });
  try {
    const result = await createGatewayOrder({ amount: 1250, tx_ref: 'WI-local-test' }, environment);
    assert.equal(result.paymentUrl, 'http://localhost:8000/pay/ORD123');

    axios.post = async () => ({
      data: {
        success: true,
        data: {
          order_id: 'ORD123',
          amount: '1250.00',
          currency: 'INR',
          environment: 'sandbox',
          payment_url: 'http://attacker.example/pay/ORD123'
        }
      }
    });
    await assert.rejects(
      createGatewayOrder({ amount: 1250, tx_ref: 'WI-local-test' }, environment),
      /untrusted checkout URL/
    );
  } finally {
    axios.post = originalPost;
  }
});

test('checkout rejects a gateway order with the wrong amount or environment', async () => {
  const originalPost = axios.post;
  const environment = {
    UPI_GATEWAY_URL: 'https://gateway.example',
    UPI_GATEWAY_ENVIRONMENT: 'sandbox',
    UPI_GATEWAY_SANDBOX_API_KEY: 'test-key',
    UPI_GATEWAY_SANDBOX_API_SECRET: 'test-secret',
    UPI_GATEWAY_SANDBOX_WEBHOOK_SECRET: 'test-webhook-secret'
  };
  axios.post = async () => ({
    data: {
      success: true,
      data: {
        order_id: 'ORD123',
        amount: '1.00',
        currency: 'INR',
        environment: 'live',
        payment_url: 'https://gateway.example/pay/ORD123'
      }
    }
  });
  try {
    await assert.rejects(createGatewayOrder({ amount: 1250, tx_ref: 'WI-test-ref' }, environment), /invalid payment order/);
  } finally {
    axios.post = originalPost;
  }
});
