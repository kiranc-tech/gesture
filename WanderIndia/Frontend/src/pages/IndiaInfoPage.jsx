import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { fallbackMedia } from '../data/mediaRegistry';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const copy = {
  destinations: ['Destinations worth taking your time for', 'Explore India through landscapes, living traditions and places with a point of view.', 'From Himalayan valleys to tropical coastlines, every route is shaped around how you want to travel.'],
  experiences: ['Travel by feeling', 'Not every traveller wants the same India. Choose a pace, a mood and a story that feels like yours.', 'Build your days around food, culture, nature, adventure or simply more room to breathe.'],
  how: ['A better way to get there', 'A considered trip starts with a conversation, not a checkout screen.', 'Review a published package, share your preferred travel date, and pay securely. A booking is confirmed after successful payment is verified.'],
  reviews: ['Real stories from real travellers', 'We publish approved customer feedback only. No invented ratings, no stock testimonials.', 'Your experience helps another traveller make a more informed choice.'],
  privacy: ['Privacy at WanderIndia', 'Your trust matters to us.', 'We collect information to respond to enquiries, process bookings, manage accounts and improve the service.'],
  terms: ['Terms and conditions', 'Simple expectations for a well-planned journey.', 'Review package details and the preferred travel date before payment. A successful, verified payment confirms a booking; the site does not show live departure dates or seat availability.'],
  careers: ['Interested in working with us?', 'Tell us about your experience and what you could bring to thoughtful travel.', 'Send a note through the contact form.'],
  contact: ['Let’s plan something memorable', 'Have a question about a destination, package or group journey?', 'Send our travel team a message about availability, custom itineraries or booking support.']
};

export default function IndiaInfoPage() {
  const { section = 'destinations' } = useParams();
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [dataError, setDataError] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactError, setContactError] = useState('');
  const [contactSuccess, setContactSuccess] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const content = copy[section] || copy.destinations;

  useEffect(() => {
    document.title = `${content[0]} | WanderIndia`;
    setDataError('');
    let active = true;
    Promise.allSettled([
      axios.get(`${API}/packages`),
      axios.get(`${API}/destinations`),
      axios.get(`${API}/reviews/public`)
    ]).then(([packageResult, destinationResult, reviewResult]) => {
      if (!active) return;
      setPackages(packageResult.status === 'fulfilled' && Array.isArray(packageResult.value.data) ? packageResult.value.data : []);
      setDestinations(destinationResult.status === 'fulfilled' && Array.isArray(destinationResult.value.data) ? destinationResult.value.data : []);
      setReviews(reviewResult.status === 'fulfilled' && Array.isArray(reviewResult.value.data) ? reviewResult.value.data : []);
      if ([packageResult, destinationResult, reviewResult].some(result => result.status === 'rejected')) {
        setDataError('Some travel information could not be loaded. Please try again later.');
      }
    });
    return () => { active = false; };
  }, [content, section]);

  const submitContact = async event => {
    event.preventDefault();
    setContactError('');
    setContactSuccess('');
    setContactSubmitting(true);
    try {
      await axios.post(`${API}/contact`, contactForm);
      setContactForm({ name: '', email: '', message: '' });
      setContactSuccess('Your message has been received. Our team will be in touch.');
    } catch (requestError) {
      setContactError(requestError.response?.data?.message || 'Your message could not be sent. Please try again.');
    } finally {
      setContactSubmitting(false);
    }
  };

  const isLegal = ['privacy', 'terms', 'careers', 'contact'].includes(section);
  const list = section === 'reviews' ? reviews : section === 'experiences' ? packages.slice(0, 6) : destinations.slice(0, 8);
  const emptyMessage = dataError
    ? 'This information is temporarily unavailable.'
    : section === 'reviews'
      ? 'No approved traveller reviews have been published yet.'
      : section === 'experiences'
        ? 'No journeys are currently published.'
        : 'No destinations are currently published.';

  return <div className="wi-app wi-info-page">
    <header className="wi-nav">
      <Link to="/" className="wi-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span><small>FIND YOUR KIND OF INDIA</small></span></Link>
      <Link className="wi-nav-cta" to="/">Back home ↗</Link>
    </header>
    <main>
      <section className="wi-info-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,22,38,.85),rgba(8,22,38,.25)),url("${fallbackMedia.kashmir.url}")` }}>
        <div className="wi-info-hero-copy"><div className="wi-eyebrow"><span/> WANDERINDIA</div><h1>{content[0]}</h1><p>{content[1]}</p></div>
      </section>
      <section className="wi-info-content">
        <p className="wi-info-lead">{content[2]}</p>
        {dataError && <p className="wi-data-alert" role="status">{dataError}</p>}
        {section === 'contact' ? <div className="wi-info-copy">
          <h2>Talk to our travel team</h2>
          <p>Send a note about a package, destination, group journey or booking. Please do not include payment card details or other sensitive information.</p>
          {contactSuccess && <p className="wi-form-success" role="status">{contactSuccess}</p>}
          {contactError && <p className="wi-form-error" role="alert">{contactError}</p>}
          <form className="wi-contact-form" onSubmit={submitContact}>
            <label>Your name<input required autoComplete="name" value={contactForm.name} onChange={event => setContactForm({ ...contactForm, name: event.target.value })} /></label>
            <label>Email<input required type="email" autoComplete="email" value={contactForm.email} onChange={event => setContactForm({ ...contactForm, email: event.target.value })} /></label>
            <label>Your message<textarea required rows="5" maxLength="3000" value={contactForm.message} onChange={event => setContactForm({ ...contactForm, message: event.target.value })} /></label>
            <button className="wi-submit" type="submit" disabled={contactSubmitting}>{contactSubmitting ? 'Sending…' : 'Send message'} <span>↗</span></button>
          </form>
        </div> : isLegal ? <div className="wi-info-copy">
          <h2>{section === 'privacy' ? 'Clear, careful and respectful' : section === 'careers' ? 'Work with us' : 'Before you book'}</h2>
          <p>{section === 'privacy'
            ? 'Booking details, contact information and account data are handled for WanderIndia operations. You may request access, correction or deletion by contacting our team.'
            : section === 'careers'
              ? 'Interested in working with WanderIndia? Send a note through our contact form and tell us about your experience and interests.'
              : 'Review package details, price, inclusions and your preferred travel date before payment. The site does not check live departures or seat availability. A booking is confirmed only after the payment provider verifies successful payment.'}</p>
          <Link className="wi-submit" to={section === 'terms' ? '/#destinations' : '/info/contact'}>{section === 'terms' ? 'Explore journeys ↗' : 'Contact us ↗'}</Link>
        </div> : <div className="wi-info-grid">
          {list.map((item, index) => <article className="wi-info-card" key={item._id || item.name || item.title || index}>
            {item.image && <img src={item.image} alt={item.name || item.title || ''} loading="lazy" />}
            <div>
              <span>{item.region || item.state || item.destination || 'WANDERINDIA'}</span>
              <h2>{item.title || item.name || (item.rating ? `${item.rating} star traveller story` : 'Traveller story')}</h2>
              <p>{item.description || item.summary || item.comment || ''}</p>
              {item.price != null && <strong>From ₹{Number(item.price).toLocaleString('en-IN')}</strong>}
            </div>
          </article>)}
          {list.length === 0 && <p className="wi-info-empty" role="status">{emptyMessage}</p>}
        </div>}
      </section>
    </main>
    <footer className="wi-footer wi-info-footer">
      <Link to="/" className="wi-brand"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span><small>FIND YOUR KIND OF INDIA</small></span></Link>
      <p>Thoughtful journeys across an incredible country.</p>
      <small>© {new Date().getFullYear()} WanderIndia. All rights reserved.</small>
    </footer>
  </div>;
}
