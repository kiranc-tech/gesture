const PAYMENT_EVENT_STATES = {
  'order.paid': 'Paid',
  'order.failed': 'Failed',
  'order.expired': 'Expired',
  'order.timeout': 'Expired',
  'order.pending': 'Processing',
  'order.under_review': 'Processing'
};

function getPaymentStateChange(booking, event, sequence) {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error('Payment event sequence is invalid.');
  }
  const paymentStatus = Object.prototype.hasOwnProperty.call(PAYMENT_EVENT_STATES, event)
    ? PAYMENT_EVENT_STATES[event]
    : undefined;
  if (!paymentStatus) throw new Error('Unsupported payment event.');
  if (sequence <= Number(booking.gatewayEventSequence || 0) || booking.paymentStatus === 'Paid') {
    return { ignored: true };
  }
  return {
    ignored: false,
    paymentStatus,
    bookingStatus: paymentStatus === 'Paid'
      ? booking.bookingStatus === 'Cancelled' ? 'Cancelled' : 'Confirmed'
      : booking.bookingStatus || 'Pending',
    amountPaid: paymentStatus === 'Paid' ? Number(booking.amount) : Number(booking.amountPaid || 0),
    gatewayEventSequence: sequence
  };
}

function validatePaymentEvent(booking, payload) {
  const data = payload?.data;
  if (!data?.order_id || !Number.isFinite(Number(data.amount)) || data.currency !== 'INR') {
    throw new Error('Payment event is missing its order, amount or currency.');
  }
  if (booking.gatewayOrderId !== data.order_id ||
      booking.gatewayEnvironment !== data.environment ||
      Math.abs(Number(booking.amount) - Number(data.amount)) >= 0.01) {
    throw new Error('Payment event does not match the booking.');
  }
  const expectedStatuses = {
    'order.paid': 'paid',
    'order.failed': 'failed',
    'order.expired': 'expired',
    'order.timeout': 'timeout',
    'order.pending': 'pending',
    'order.under_review': 'under_review'
  };
  const expectedStatus = Object.prototype.hasOwnProperty.call(expectedStatuses, payload.event)
    ? expectedStatuses[payload.event]
    : undefined;
  if (!expectedStatus || data.status !== expectedStatus) {
    throw new Error('Payment event name and order status do not match.');
  }
  return true;
}

module.exports = { getPaymentStateChange, validatePaymentEvent };
