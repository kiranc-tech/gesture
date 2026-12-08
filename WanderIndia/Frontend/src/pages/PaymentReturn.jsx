import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function PaymentReturn() {
  const [params] = useSearchParams();
  const txRef = params.get('tx_ref') || '';
  const [status, setStatus] = useState('checking');
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    let attempts = 0;
    let timer;
    const token = localStorage.getItem('wi_customer_token');
    setBooking(null);

    if (!txRef) {
      setStatus('invalid');
      setMessage('We could not find a booking reference for this payment.');
      return () => { active = false; };
    }
    if (!token) {
      setStatus('signin');
      setMessage('Sign in to securely check the status of your booking.');
      return () => { active = false; };
    }

    const checkStatus = async () => {
      try {
        const response = await axios.get(`${API}/bookings/payment-status/${encodeURIComponent(txRef)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!active) return;
        const result = response.data;
        setBooking(result);
        if (result.paymentStatus === 'Paid' && result.bookingStatus === 'Confirmed') {
          setStatus('success');
          return;
        }
        if (result.paymentStatus === 'Paid' && result.bookingStatus === 'Cancelled') {
          setStatus('cancelled_after_payment');
          setMessage('Payment was received after this booking had been cancelled. Please contact support with your booking reference to resolve the payment.');
          return;
        }
        if (['Failed', 'Expired', 'Cancelled'].includes(result.paymentStatus)) {
          setStatus('failed');
          setMessage('Payment was not completed. Your trip has not been confirmed. If money was deducted, contact support with your booking reference.');
          return;
        }
        attempts += 1;
        if (attempts >= 30) {
          setStatus('pending');
          setMessage('Your payment is still being verified. Please do not pay again; check your booking history shortly.');
          return;
        }
        timer = window.setTimeout(checkStatus, 2000);
      } catch (error) {
        if (!active) return;
        setStatus('error');
        setMessage(error.response?.data?.message || 'We could not check this payment right now. Please try again from your account.');
      }
    };

    checkStatus();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [txRef, retryCount]);

  const heading = status === 'success' ? 'Payment confirmed' :
    status === 'checking' ? 'Checking your payment' :
    status === 'pending' ? 'Payment verification is taking longer' :
    status === 'failed' ? 'Payment not completed' :
    status === 'cancelled_after_payment' ? 'Payment received, booking cancelled' : 'Payment status';

  const statusIcon = status === 'success' ? '✓' : status === 'checking' ? '…' : status === 'failed' || status === 'cancelled_after_payment' || status === 'invalid' ? '!' : '↻';
  const canRetry = ['pending', 'error'].includes(status);

  return <main className="wi-payment-page">
    <Link to="/" className="wi-brand wi-payment-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span><small>BOOKING & PAYMENT</small></span></Link>
    <section className={`wi-payment-card wi-payment-${status}`} aria-labelledby="payment-heading">
      <div className="wi-payment-status-icon" aria-hidden="true">{statusIcon}</div>
      <div className="wi-eyebrow wi-eyebrow-dark">WANDERINDIA · SECURE CHECKOUT</div>
      <h1 id="payment-heading">{heading}</h1>
      {status === 'success'
        ? <p className="wi-payment-message" role="status">Payment verified successfully. Your booking for <strong>{booking.destination}</strong> is now confirmed.</p>
        : <p className="wi-payment-message" role={status === 'checking' ? 'status' : 'alert'}>{message || 'We are waiting for secure confirmation from the payment gateway.'}</p>}
      {booking && <dl className="wi-payment-summary">
        <div><dt>Booking reference</dt><dd>{booking.tx_ref}</dd></div>
        {booking.amount != null && <div><dt>Amount</dt><dd>{money(booking.amount)}</dd></div>}
        {booking.destination && <div><dt>Journey</dt><dd>{booking.destination}</dd></div>}
        {booking.bookingStatus && <div><dt>Booking status</dt><dd>{booking.bookingStatus}</dd></div>}
      </dl>}
      {status === 'signin' && <p className="wi-payment-help">After signing in, return to this page to check the payment securely.</p>}
      <div className="wi-payment-actions">
        {status === 'signin' && <Link className="wi-primary-button" to="/login">Sign in to check status ↗</Link>}
        {status !== 'signin' && <Link className="wi-primary-button" to="/dashboard">{status === 'success' ? 'View confirmed booking' : 'View my bookings'} ↗</Link>}
        {canRetry && <button className="wi-payment-retry" type="button" onClick={() => { setStatus('checking'); setMessage(''); setRetryCount(value => value + 1); }}>Check status again</button>}
        <Link className="wi-payment-back" to="/">Back to journeys</Link>
      </div>
      {['pending', 'error', 'cancelled_after_payment'].includes(status) && <p className="wi-payment-support">If money has been deducted, do not pay again until the status is resolved. Keep your booking reference and contact the WanderIndia team.</p>}
    </section>
    <p className="wi-payment-footnote">We show a booking as confirmed only after the payment provider verifies the transaction.</p>
  </main>;
}

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
