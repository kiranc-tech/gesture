function getDemoPaymentUpdate(booking) {
  if (!booking || booking.gatewayEnvironment !== 'demo') {
    throw new Error('This booking is not a demo payment.');
  }
  if (booking.paymentStatus === 'Demo' && booking.bookingStatus === 'Confirmed') {
    return null;
  }
  if (booking.paymentStatus !== 'Pending' || booking.bookingStatus !== 'Pending') {
    throw new Error('Only pending demo bookings can be confirmed.');
  }
  return {
    paymentStatus: 'Demo',
    bookingStatus: 'Confirmed',
    amountPaid: 0
  };
}

module.exports = { getDemoPaymentUpdate };
