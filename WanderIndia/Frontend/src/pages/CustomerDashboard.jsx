import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('wi_customer_token')}` } });
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
const date = value => value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not provided';

function StatusPill({ value, kind }) {
  const label = value || 'Unknown';
  return <span className={`wi-status-pill wi-status-${String(label).toLowerCase().replace(/[^a-z]+/g, '-')}`} aria-label={`${kind}: ${label}`}>{label}</span>;
}

export default function CustomerDashboard() {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    if (!localStorage.getItem('wi_customer_token')) {
      navigate('/login', { replace: true });
      return () => { active = false; };
    }

    Promise.all([
      axios.get(`${API}/customer/me`, auth()),
      axios.get(`${API}/customer/bookings`, auth()),
      axios.get(`${API}/customer/wishlist`, auth())
    ]).then(([profile, bookingResponse, wishlistResponse]) => {
      if (!active) return;
      setUser(profile.data.user);
      setBookings(Array.isArray(bookingResponse.data) ? bookingResponse.data : []);
      setWishlist(Array.isArray(wishlistResponse.data) ? wishlistResponse.data : []);
    }).catch(requestError => {
      if (!active) return;
      if ([401, 403].includes(requestError.response?.status)) {
        localStorage.removeItem('wi_customer_token');
        localStorage.removeItem('wi_customer_user');
        navigate('/login', { replace: true });
      } else {
        setError(requestError.response?.data?.message || 'Could not load your dashboard. Please try again.');
      }
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [navigate]);

  const removeWishlist = async packageId => {
    setError('');
    setRemovingId(packageId);
    try {
      const response = await axios.delete(`${API}/customer/wishlist/${packageId}`, auth());
      setWishlist(Array.isArray(response.data) ? response.data : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not remove this saved trip.');
    } finally {
      setRemovingId('');
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/customer/logout`, {}, auth());
    } catch {
      // Local removal still ends the browser session.
    } finally {
      localStorage.removeItem('wi_customer_token');
      localStorage.removeItem('wi_customer_user');
      navigate('/login', { replace: true });
    }
  };

  if (loading) return <main className="wi-dashboard"><div className="wi-dashboard-loading" role="status"><span className="wi-loading-mark">✦</span><p>Loading your private travel dashboard…</p></div></main>;

  return <main className="wi-dashboard">
    <header className="wi-dashboard-head">
      <Link to="/" className="wi-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span><small>YOUR TRAVEL SPACE</small></span></Link>
      <div className="wi-dashboard-head-actions"><Link to="/" className="wi-dashboard-home">Explore trips</Link><button className="wi-logout-button" onClick={logout}>Sign out</button></div>
    </header>
    <section className="wi-dashboard-intro">
      <div className="wi-eyebrow wi-eyebrow-dark">YOUR WANDERINDIA</div>
      <h1>{user ? `Hello, ${user.fullName.split(' ')[0]}.` : 'Your dashboard.'}</h1>
      <p>Your private space for account details, saved journeys and booking updates.</p>
    </section>
    {error && <p className="wi-form-error wi-dashboard-alert" role="alert">{error}</p>}
    <section className="wi-dashboard-grid">
      <article className="wi-dashboard-panel wi-account-panel">
        <div className="wi-panel-icon" aria-hidden="true">01</div>
        <div className="wi-eyebrow wi-eyebrow-dark">ACCOUNT</div>
        {user ? <><h2>{user.fullName}</h2><p>{user.email}</p><p>{user.phone} · {[user.city, user.country].filter(Boolean).join(', ')}</p></> : <p>Account details are unavailable.</p>}
      </article>
      <article className="wi-dashboard-panel wi-booking-count-panel">
        <div className="wi-panel-icon" aria-hidden="true">02</div>
        <div className="wi-eyebrow wi-eyebrow-dark">BOOKING REQUESTS</div>
        <h2>{bookings.length}</h2>
        <p>{bookings.length === 1 ? 'Request linked to your account.' : 'Requests linked to your account.'}</p>
      </article>
    </section>
    <section className="wi-dashboard-panel wi-saved-panel">
      <div className="wi-dashboard-section-head"><div><div className="wi-eyebrow wi-eyebrow-dark">SAVED FOR LATER</div><h2>Your wishlist</h2></div><Link to="/" className="wi-inline-link">Find another journey ↗</Link></div>
      {wishlist.length ? <div className="wi-wishlist-grid">{wishlist.map(item => <article className="wi-wishlist-card" key={item._id}>
        {item.image ? <img src={item.image} alt="" loading="lazy" onError={event => { event.currentTarget.style.visibility = 'hidden'; }} /> : <div className="wi-image-placeholder" aria-hidden="true" />}
        <div><h3>{item.title}</h3><p>{item.region} · {item.duration}</p><strong>{item.price != null ? `From ${money(item.price)}` : 'Price on request'}</strong></div>
        <div className="wi-wishlist-actions"><Link to={`/packages/${item._id}`}>View package ↗</Link><button className="wi-text-button" type="button" disabled={removingId === item._id} onClick={() => removeWishlist(item._id)}>{removingId === item._id ? 'Removing…' : 'Remove'}</button></div>
      </article>)}</div> : <div className="wi-dashboard-empty"><span aria-hidden="true">✦</span><h3>Your next favourite might be out there.</h3><p>Save journeys from the homepage to keep them close while you decide.</p><Link className="wi-primary-button" to="/">Browse journeys ↗</Link></div>}
    </section>
    <section className="wi-dashboard-panel wi-bookings-panel">
      <div className="wi-dashboard-section-head"><div><div className="wi-eyebrow wi-eyebrow-dark">YOUR TRIPS</div><h2>Booking history</h2></div><span className="wi-bookings-count">{bookings.length} {bookings.length === 1 ? 'request' : 'requests'}</span></div>
      {bookings.length ? <div className="wi-booking-list">{bookings.map(booking => <article className="wi-booking-card" key={booking._id}>
        <div className="wi-booking-card-main"><span className="wi-booking-kicker">BOOKING · {String(booking.tx_ref || booking._id).slice(-8).toUpperCase()}</span><strong>{booking.destination}</strong><small>Preferred date: {date(booking.date)} · {booking.tickets} traveller{booking.tickets === 1 ? '' : 's'}</small></div>
        <div className="wi-booking-amount"><small>Total</small><strong>{money(booking.amount)}</strong></div>
        <div className="wi-booking-status"><StatusPill value={booking.paymentStatus} kind="Payment status"/><StatusPill value={booking.bookingStatus} kind="Booking status"/></div>
      </article>)}</div> : <div className="wi-dashboard-empty wi-bookings-empty"><span aria-hidden="true">↗</span><h3>Your travel plans will show up here.</h3><p>Browse a published package to start a booking request.</p><Link className="wi-primary-button" to="/">Explore journeys ↗</Link></div>}
      <p className="wi-dashboard-disclaimer">Preferred travel dates are not checked against a live departure or seat inventory. Booking status updates after payment verification.</p>
    </section>
  </main>;
}
