const axios = require('axios');
const crypto = require('crypto');

const SIGNATURE_TOLERANCE_SECONDS = 300;

function getGatewayConfiguration(environment = process.env) {
  const mode = environment.UPI_GATEWAY_ENVIRONMENT || 'sandbox';
  if (!['sandbox', 'live'].includes(mode)) throw new Error('UPI_GATEWAY_ENVIRONMENT must be sandbox or live.');
  const prefix = mode === 'live' ? 'LIVE' : 'SANDBOX';
  const baseUrl = String(environment.UPI_GATEWAY_URL || '').trim().replace(/\/+$/, '');
  const apiKey = String(environment[`UPI_GATEWAY_${prefix}_API_KEY`] || '').trim();
  const apiSecret = String(environment[`UPI_GATEWAY_${prefix}_API_SECRET`] || '').trim();
  const webhookSecret = String(environment[`UPI_GATEWAY_${prefix}_WEBHOOK_SECRET`] || '').trim();
  if (!baseUrl || !apiKey || !apiSecret || !webhookSecret) {
    throw new Error(`Configure UPI_GATEWAY_URL and the ${mode} API and webhook credentials.`);
  }
  const gatewayUrl = new URL(baseUrl);
  if (gatewayUrl.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(gatewayUrl.hostname)) {
    throw new Error('UPI_GATEWAY_URL must use HTTPS.');
  }
  return { mode, baseUrl, apiKey, apiSecret, webhookSecret };
}

function getWebhookSecret(mode, environment = process.env) {
  if (!['sandbox', 'live'].includes(mode)) throw new Error('Payment webhook environment is invalid.');
  const prefix = mode === 'live' ? 'LIVE' : 'SANDBOX';
  const secret = String(environment[`UPI_GATEWAY_${prefix}_WEBHOOK_SECRET`] || '').trim();
  if (!secret) throw new Error(`UPI_GATEWAY_${prefix}_WEBHOOK_SECRET is not configured.`);
  return secret;
}

async function createGatewayOrder(booking, environment = process.env) {
  const config = getGatewayConfiguration(environment);
  const redirectBase = String(environment.PAYMENT_RETURN_URL || '').trim();
  const payload = {
    amount: Number(booking.amount.toFixed(2)),
    client_order_id: booking.tx_ref
  };
  if (redirectBase) {
    const redirectUrl = new URL('/payment/return', redirectBase);
    redirectUrl.searchParams.set('tx_ref', booking.tx_ref);
    payload.redirect_url = redirectUrl.toString();
  }
  const response = await axios.post(`${config.baseUrl}/api/v1/orders`, payload, {
    headers: {
      'X-Api-Key': config.apiKey,
      'X-Api-Secret': config.apiSecret,
      'Idempotency-Key': booking.tx_ref,
      'Content-Type': 'application/json'
    },
    timeout: 10000
  });
  const order = response.data?.data;
  if (!response.data?.success || !order?.order_id || !order?.payment_url ||
      Number(order.amount) !== Number(booking.amount) || order.currency !== 'INR' ||
      order.environment !== config.mode) {
    throw new Error('Gateway returned an invalid payment order.');
  }
  const paymentUrl = new URL(order.payment_url);
  const gatewayUrl = new URL(config.baseUrl);
  const localGateway = ['localhost', '127.0.0.1', '[::1]'].includes(gatewayUrl.hostname);
  if ((paymentUrl.protocol !== 'https:' && !(localGateway && paymentUrl.protocol === 'http:')) ||
      paymentUrl.host !== gatewayUrl.host) {
    throw new Error('Gateway returned an untrusted checkout URL.');
  }
  return { orderId: order.order_id, paymentUrl: paymentUrl.toString() };
}

function verifyWebhookSignature(signatureHeader, rawBody, secret, now = Date.now()) {
  if (!Buffer.isBuffer(rawBody) || !secret || typeof signatureHeader !== 'string') return false;
  const match = /^t=(\d+),v1=([a-f0-9]{64})$/.exec(signatureHeader);
  if (!match) return false;
  const timestamp = Number(match[1]);
  if (!Number.isSafeInteger(timestamp) || Math.abs(Math.floor(now / 1000) - timestamp) > SIGNATURE_TOLERANCE_SECONDS) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${match[1]}.`).update(rawBody).digest();
  const received = Buffer.from(match[2], 'hex');
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

module.exports = { createGatewayOrder, getGatewayConfiguration, getWebhookSecret, verifyWebhookSignature };
