import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL as API } from '../config/api.js';

export default function PaymentReturn() {
  const [params] = useSearchParams();
  const txRef = params.get('tx_ref') || '';
  const demo = params.get('demo') === '1';
  const [status, setStatus] = useState('checking');
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [submittingDemo, setSubmittingDemo] = useState(false);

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
        if (demo) {
          if (result.gatewayEnvironment !== 'demo') {
            setStatus('error');
            setMessage('This demo checkout is not available for this booking.');
          } else if (result.paymentStatus === 'Demo' && result.bookingStatus === 'Confirmed') {
            setStatus('demo_success');
          } else if (result.paymentStatus === 'Pending') {
            setStatus('demo_checkout');
          } else {
            setStatus('failed');
            setMessage('This demo payment is no longer available.');
          }
          return;
        }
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
  }, [txRef, retryCount, demo]);

  const completeDemoPayment = async () => {
    setSubmittingDemo(true);
    setMessage('');
    try {
      const { data } = await axios.post(`${API}/bookings/demo-payments/${encodeURIComponent(txRef)}`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('wi_customer_token')}` }
      });
      setBooking(data);
      setStatus('demo_success');
      setMessage(data.message);
    } catch (error) {
      setStatus('error');
      setMessage(error.response?.data?.message || 'Could not confirm this demo payment.');
    } finally {
      setSubmittingDemo(false);
    }
  };

  const heading = status === 'success' ? 'Payment confirmed' :
    status === 'demo_success' ? 'Demo payment confirmed' :
    status === 'demo_checkout' ? 'Demo checkout' :
    status === 'checking' ? 'Checking your payment' :
    status === 'pending' ? 'Payment verification is taking longer' :
    status === 'failed' ? 'Payment not completed' :
    status === 'cancelled_after_payment' ? 'Payment received, booking cancelled' : 'Payment status';

  const statusIcon = status === 'success' || status === 'demo_success' ? '✓' : status === 'checking' ? '…' : status === 'failed' || status === 'cancelled_after_payment' || status === 'invalid' ? '!' : '↻';
  const canRetry = ['pending', 'error'].includes(status);
  const paymentStyle = status === 'demo_success' ? 'success' : status === 'demo_checkout' ? 'pending' : status;

  return <main className="wi-payment-page">
    <Link to="/" className="wi-brand wi-payment-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span><small>BOOKING & PAYMENT</small></span></Link>
    <section className={`wi-payment-card wi-payment-${paymentStyle}`} aria-labelledby="payment-heading">
      <div className="wi-payment-status-icon" aria-hidden="true">{statusIcon}</div>
      <div className="wi-eyebrow wi-eyebrow-dark">{demo ? 'WANDERINDIA · DEMO PAYMENT' : 'WANDERINDIA · SECURE CHECKOUT'}</div>
      <h1 id="payment-heading">{heading}</h1>
      {(status === 'success' || status === 'demo_success')
        ? <p className="wi-payment-message" role="status">{status === 'demo_success' ? 'Demo payment completed. No money was charged.' : 'Payment verified successfully.'} Your booking for <strong>{booking.destination}</strong> is now confirmed.</p>
        : status === 'demo_checkout'
          ? <p className="wi-payment-message" role="status">This is a simulated payment. No money will be charged and no card or UPI details are needed.</p>
          : <p className="wi-payment-message" role={status === 'checking' ? 'status' : 'alert'}>{message || 'We are waiting for secure confirmation from the payment gateway.'}</p>}
      {booking && <dl className="wi-payment-summary">
        <div><dt>Booking reference</dt><dd>{booking.tx_ref}</dd></div>
        {booking.amount != null && <div><dt>Amount</dt><dd>{money(booking.amount)}</dd></div>}
        {booking.destination && <div><dt>Journey</dt><dd>{booking.destination}</dd></div>}
        {booking.date && <div><dt>Travel date</dt><dd>{moneyDate(booking.date)}</dd></div>}
        {booking.tickets != null && <div><dt>Travellers</dt><dd>{booking.tickets}</dd></div>}
        {booking.bookingStatus && <div><dt>Booking status</dt><dd>{booking.bookingStatus}</dd></div>}
      </dl>}
      {status === 'signin' && <p className="wi-payment-help">After signing in, return to this page to check the payment securely.</p>}
      <div className="wi-payment-actions">
        {status === 'signin' && <Link className="wi-primary-button" to="/login">Sign in to check status ↗</Link>}
        {status === 'demo_checkout' && <button className="wi-primary-button" type="button" disabled={submittingDemo} onClick={completeDemoPayment}>{submittingDemo ? 'Confirming demo…' : 'Complete demo payment'}</button>}
        {status === 'demo_checkout' && <Link className="wi-payment-back" to="/dashboard">Leave checkout</Link>}
        {status !== 'signin' && status !== 'demo_checkout' && <Link className="wi-primary-button" to="/dashboard">{status === 'success' || status === 'demo_success' ? 'View confirmed booking' : 'View my bookings'} ↗</Link>}
        {canRetry && <button className="wi-payment-retry" type="button" onClick={() => { setStatus('checking'); setMessage(''); setRetryCount(value => value + 1); }}>Check status again</button>}
        <Link className="wi-payment-back" to="/">Back to journeys</Link>
      </div>
      {['pending', 'error', 'cancelled_after_payment'].includes(status) && <p className="wi-payment-support">If money has been deducted, do not pay again until the status is resolved. Keep your booking reference and contact the WanderIndia team.</p>}
    </section>
    <p className="wi-payment-footnote">{demo ? 'Demo payments do not process money. Bookings are clearly marked Demo.' : 'We show a booking as confirmed only after the payment provider verifies the transaction.'}</p>
  </main>;
}

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
const moneyDate = value => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
