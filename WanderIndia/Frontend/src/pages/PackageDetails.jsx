import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
function DetailSection({ title, children }) {
  return <section className="wi-detail-section"><h2>{title}</h2>{children}</section>;
}

function ListOrUnavailable({ items, unavailable = 'Not provided for this package yet.' }) {
  if (!items?.length) return <p className="wi-detail-muted">{unavailable}</p>;
  return <ul className="wi-detail-list">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export default function PackageDetails() {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '', travelDate: '', travellers: 2 });
  const [notice, setNotice] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setRecord(null);
    setError('');
    setLoading(true);
    if (!packageId || packageId.startsWith('fallback-')) {
      setError('This package is not available for public booking.');
      setLoading(false);
      return undefined;
    }
    axios.get(`${API}/packages/${packageId}`).then(response => {
      if (active) setRecord(response.data);
    }).catch(responseError => {
      if (active) setError(responseError.response?.data?.message || 'Could not load this package.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [packageId]);

  useEffect(() => {
    if (record?.package?.title) {
      document.title = `${record.package.title} | WanderIndia`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', record.package.description || `Explore ${record.package.title} with WanderIndia.`);
    }
  }, [record]);

  useEffect(() => {
    axios.get(`${API}/reviews/public`).then(response => {
      if (Array.isArray(response.data)) setReviews(response.data);
    }).catch(() => setReviews([]));
  }, []);

  const packageItem = record?.package ? {
    ...record.package,
    title: record.package.title,
    duration: record.package.duration,
    region: record.package.region
  } : null;
  const details = packageItem?.details || {};
  const bookingPayload = useMemo(() => packageItem && ({
    name: packageItem.title,
    price: packageItem.price,
    days: packageItem.duration
  }), [packageItem]);

  const submitBooking = async event => {
    event.preventDefault();
    if (bookingSubmitting) return;
    const token = localStorage.getItem('wi_customer_token');
    if (!token) {
      setNotice('Please sign in or create an account before requesting a booking.');
      setBooking(null);
      navigate('/login');
      return;
    }
    setNotice('');
    setBookingSubmitting(true);
    try {
      const paymentResponse = await axios.post(`${API}/bookings`, {
        first_name: form.name.trim().split(/\s+/)[0],
        last_name: form.name.trim().split(/\s+/).slice(1).join(' ') || '-',
        date: form.travelDate,
        tickets: Number(form.travellers),
        packageId: packageItem._id,
        phone: form.phone,
      }, { headers: { Authorization: `Bearer ${token}` } });
      if (!paymentResponse.data.checkoutUrl) throw new Error('The secure payment link was not returned.');
      window.location.assign(paymentResponse.data.checkoutUrl);
      setBooking(null);
    } catch (requestError) {
      if ([401, 403].includes(requestError.response?.status)) {
        localStorage.removeItem('wi_customer_token');
        localStorage.removeItem('wi_customer_user');
        navigate('/login');
        return;
      }
      setNotice(requestError.response?.data?.message || requestError.message || 'Booking could not be submitted. Please try again.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  if (loading) return <main className="wi-detail-state"><p>Loading package details…</p></main>;
  if (error || !packageItem) return <main className="wi-detail-state"><h1>Package details unavailable</h1><p>{error || 'This package is not available for public viewing.'}</p><Link className="wi-nav-cta" to="/">Back to trips ↗</Link></main>;

  return <div className="wi-app wi-details-page">
    <header className="wi-nav"><Link to="/" className="wi-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span><small>FIND YOUR KIND OF INDIA</small></span></Link><Link className="wi-nav-cta" to="/">Back to trips <span>↗</span></Link></header>
    <main>
      <section className="wi-detail-hero">{packageItem.image?<img src={packageItem.image} alt={packageItem.title} onError={event=>{event.currentTarget.style.visibility='hidden';}} />:<div className="wi-image-placeholder wi-detail-hero-placeholder" aria-hidden="true"/>}<div className="wi-detail-hero-shade"/><div className="wi-detail-hero-copy"><div className="wi-eyebrow"><span/> {packageItem.category || 'JOURNEY'}</div><h1>{packageItem.title}</h1><p>{packageItem.region} · {packageItem.duration}</p></div></section>
      <div className="wi-detail-layout">
        <article className="wi-detail-main">
          <DetailSection title="Package overview"><p>{packageItem.description}</p><p>{details.destinationDetails || 'Destination details have not been added for this package yet.'}</p></DetailSection>
          <DetailSection title="Day-wise itinerary">{record.itinerary?.length ? <div className="wi-itinerary-list">{record.itinerary.map(day => <article key={day._id || day.day}><div className="wi-itinerary-day">DAY {day.day}</div><div><h3>{day.title}</h3><p>{day.description}</p><ListOrUnavailable items={day.activities} unavailable="No activities recorded for this day." />{day.accommodation && <p className="wi-detail-note"><strong>Accommodation:</strong> {day.accommodation}</p>}</div></article>)}</div> : <p className="wi-detail-muted">A day-wise itinerary has not been published for this package yet.</p>}</DetailSection>
          <DetailSection title="Accommodation"><div className="wi-accommodation-grid">{details.accommodations?.length ? details.accommodations.map((hotel, index) => <article key={`${hotel.name}-${index}`}><h3>{hotel.name || 'Accommodation option'}</h3><p>{hotel.location || 'Location not provided.'}</p><p>{hotel.roomCategory || 'Room category not provided.'} · {hotel.stayDuration || 'Stay duration not provided.'}</p><ListOrUnavailable items={hotel.facilities} unavailable="Facilities not provided." />{hotel.priceNote && <p className="wi-detail-note">{hotel.priceNote}</p>}{hotel.sourceUrl && <a href={hotel.sourceUrl} target="_blank" rel="noreferrer">View source ↗</a>}<small>Approval: {hotel.approvalStatus || 'draft'}</small></article>) : <p className="wi-detail-muted">No accommodation has been researched and approved for this package yet.</p>}</div></DetailSection>
          <div className="wi-detail-two-col"><DetailSection title="Meals & transport"><p><strong>Meals:</strong> {details.meals || 'Not provided.'}</p><p><strong>Transportation:</strong> {details.transportation || 'Not provided.'}</p><p><strong>Pickup and drop:</strong> {details.pickupDrop || 'Not provided.'}</p></DetailSection><DetailSection title="Activities"><h3>Included</h3><ListOrUnavailable items={details.includedActivities} /><h3>Optional</h3><ListOrUnavailable items={details.optionalActivities} /></DetailSection></div>
          <div className="wi-detail-two-col"><DetailSection title="Inclusions"><ListOrUnavailable items={details.inclusions} /></DetailSection><DetailSection title="Exclusions"><ListOrUnavailable items={details.exclusions} /></DetailSection></div>
          <DetailSection title="Charges and policies"><p><strong>Additional charges:</strong> {details.additionalCharges || 'Not provided.'}</p><p><strong>Taxes and other fees:</strong> {details.taxesAndFees || 'Not provided.'}</p><p><strong>Cancellation and refund policy:</strong> {details.cancellationPolicy || 'Not provided.'}</p><p><strong>Terms and conditions:</strong> {details.terms || 'Not provided.'}</p></DetailSection>
          <DetailSection title="Important information"><p><strong>Instructions:</strong> {details.importantInstructions || 'Not provided.'}</p><p><strong>Safety:</strong> {details.safetyInformation || 'Not provided.'}</p><p className="wi-detail-disclaimer">{details.disclaimer || 'Your preferred date is not checked against a live departure calendar or seat inventory. Contact the WanderIndia team to confirm date and availability details before paying.'}</p></DetailSection>
          <DetailSection title="Traveller reviews">
            {reviews.filter(review => review.destination?.toLowerCase().includes(packageItem.region.toLowerCase()) || review.destination?.toLowerCase().includes(packageItem.title.toLowerCase())).length
              ? reviews.filter(review => review.destination?.toLowerCase().includes(packageItem.region.toLowerCase()) || review.destination?.toLowerCase().includes(packageItem.title.toLowerCase())).slice(0, 3).map(review => <article className="wi-detail-review" key={review._id}><div className="wi-review-stars">{'★'.repeat(review.rating)} {review.verifiedBooking && <small>Verified booking</small>}</div><p>“{review.comment}”</p><strong>{review.name}</strong><span>{review.destination}</span></article>)
              : <p className="wi-detail-muted">No approved reviews for this journey yet. We only publish genuine traveller feedback.</p>}
          </DetailSection>
        </article>
        <aside className="wi-detail-sidebar"><div className="wi-detail-price"><small>{packageItem.price == null ? 'PACKAGE PRICE' : 'TRIP FROM'}</small><strong>{packageItem.price == null ? 'Price on request' : money(packageItem.price)}</strong><span>{packageItem.duration} · {packageItem.region}</span>{packageItem._id&&packageItem.price!=null?<button className="wi-submit" onClick={() => setBooking(bookingPayload)}>Book and pay securely <span>↗</span></button>:<span>Online checkout is unavailable until a published price is added.</span>}<Link className="wi-whatsapp-cta" to="/info/contact">Ask about this journey ↗</Link></div><div className="wi-detail-fact"><span>Category</span><strong>{packageItem.category || 'Not provided'}</strong></div><div className="wi-detail-fact"><span>Departure dates</span><strong>No live departure calendar is available. Contact our team before booking.</strong></div></aside>
      </div>
    </main>
    {notice && <div className="wi-toast" role="status">{notice}<button onClick={() => setNotice('')}>×</button></div>}
    {booking && <div className="wi-modal-backdrop" onClick={() => { if (!bookingSubmitting) setBooking(null); }}><section className="wi-modal" onClick={event => event.stopPropagation()}><button className="wi-modal-close" disabled={bookingSubmitting} onClick={() => setBooking(null)}>×</button><div className="wi-eyebrow wi-eyebrow-dark">LET'S PLAN YOUR TRIP</div><h2>{booking.name}</h2><p className="wi-modal-price">{money(booking.price)} per traveller · {booking.days}</p><form onSubmit={submitBooking}><label>Full name<input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })}/></label><label>Phone number<input required type="tel" autoComplete="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })}/></label><div className="wi-form-row"><label>Preferred travel date<input required type="date" min={new Date().toISOString().slice(0, 10)} value={form.travelDate} onChange={event => setForm({ ...form, travelDate: event.target.value })}/></label><label>Travellers<input required type="number" min="1" max="20" value={form.travellers} onChange={event => setForm({ ...form, travellers: event.target.value })}/></label></div><p className="wi-detail-muted">This date is a preference, not a live departure or seat-availability check.</p><p className="wi-modal-price">Total: {money(Number(booking.price) * Number(form.travellers))}</p>{notice && <p className="wi-form-error" role="alert">{notice}</p>}<button className="wi-submit" type="submit" disabled={bookingSubmitting}>{bookingSubmitting ? 'Connecting to secure checkout…' : 'Continue to secure payment'} <span>↗</span></button><small>Your booking is confirmed only after the payment gateway verifies successful payment. A failed payment will not confirm the booking.</small></form></section></div>}
  </div>;
}
