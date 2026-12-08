import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const STORAGE_KEY = 'wi_compare_packages';
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

export default function ComparePackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(saved)) saved = [];
    } catch {
      saved = [];
      setMessage('Your saved comparison could not be read. You can start a new comparison from the homepage.');
    }

    if (saved.length === 0) {
      setLoading(false);
      return () => { active = false; };
    }

    axios.get(`${API}/packages`).then(response => {
      if (!active) return;
      const livePackages = new Map((Array.isArray(response.data) ? response.data : []).map(item => [String(item._id), item]));
      const current = saved.map(item => livePackages.get(String(item?._id))).filter(Boolean).slice(0, 3);
      if (current.length !== saved.length) {
        setMessage('Some saved packages are no longer published and have been removed from this comparison.');
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      setPackages(current);
    }).catch(() => {
      if (active) setLoadError('Saved packages could not be checked against the current catalogue. Please try again later.');
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, []);

  const remove = id => {
    const next = packages.filter(item => String(item._id) !== String(id));
    setPackages(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  return <main className="wi-compare-page">
    <header className="wi-dashboard-head"><Link to="/" className="wi-brand"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span></span></Link><Link className="wi-nav-cta" to="/">Explore trips ↗</Link></header>
    <section className="wi-dashboard-intro"><div className="wi-eyebrow wi-eyebrow-dark">TRIP COMPARISON</div><h1>Choose what feels right.</h1><p>Compare up to three published packages side by side. Prices and details remain subject to confirmation.</p></section>
    {message && <p className="wi-data-alert" role="status">{message}</p>}
    {loading ? <section className="wi-dashboard-panel wi-compare-empty" role="status"><p>Checking your saved packages…</p></section> :
      loadError ? <section className="wi-dashboard-panel wi-compare-empty"><h2>Comparison temporarily unavailable.</h2><p>{loadError}</p><Link className="wi-primary-button" to="/">Browse packages ↗</Link></section> :
      packages.length ? <div className="wi-compare-grid">{packages.map(item => <article className="wi-compare-card" key={item._id}>
        {item.image ? <img src={item.image} alt={item.title || item.name} /> : <div className="wi-image-placeholder" aria-hidden="true" />}
        <div className="wi-compare-card-body"><div className="wi-eyebrow wi-eyebrow-dark">{item.category || 'Journey'}</div><h2>{item.title || item.name}</h2><p>{item.description || 'Package description not provided.'}</p><dl><div><dt>Region</dt><dd>{item.region || 'India'}</dd></div><div><dt>Duration</dt><dd>{item.duration || 'Not provided'}</dd></div><div><dt>Price</dt><dd>{item.price == null ? 'Price on request' : money(item.price)}</dd></div></dl><div className="wi-compare-actions"><Link className="wi-explore-button" to={`/packages/${item._id}`}>Explore trip ↗</Link><button type="button" className="wi-text-button" onClick={() => remove(item._id)}>Remove</button></div></div>
      </article>)}</div> : <section className="wi-dashboard-panel wi-compare-empty"><h2>{message ? 'No current packages to compare.' : 'No trips to compare yet.'}</h2><p>Use “Compare” on a published package card to build a short list of up to three journeys.</p><Link className="wi-primary-button" to="/">Browse packages ↗</Link></section>}
  </main>;
}
