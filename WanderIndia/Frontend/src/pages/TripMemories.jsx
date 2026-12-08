import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const formatDate = value => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function MemoryMap({ memory, selectedStop, setSelectedStop }) {
  const stops = memory.stops || [];
  const bounds = stops.reduce((result, stop) => ({
    minLat: Math.min(result.minLat, stop.latitude),
    maxLat: Math.max(result.maxLat, stop.latitude),
    minLng: Math.min(result.minLng, stop.longitude),
    maxLng: Math.max(result.maxLng, stop.longitude)
  }), { minLat: 8, maxLat: 37, minLng: 68, maxLng: 97 });
  const latRange = Math.max(bounds.maxLat - bounds.minLat, 1);
  const lngRange = Math.max(bounds.maxLng - bounds.minLng, 1);
  return <div className="wi-memory-map" aria-label={`Historical map for ${memory.title}`}>
    <div className="wi-memory-map-watermark">HISTORICAL STOPS · VERIFIED RECORDS</div>
    {stops.map((stop, index) => {
      const left = `${((stop.longitude - bounds.minLng) / lngRange) * 82 + 9}%`;
      const top = `${((bounds.maxLat - stop.latitude) / latRange) * 72 + 12}%`;
      return <button key={stop._id || stop.name} className={`wi-memory-pin ${selectedStop?._id === stop._id ? 'active' : ''}`} style={{ left, top }} onClick={() => setSelectedStop(stop)} aria-label={`Show ${stop.name}`}>
        <span>{index + 1}</span>
      </button>;
    })}
    {!stops.length && <p className="wi-memory-map-empty">The verified historical record has no mapped stops yet.</p>}
  </div>;
}

export default function TripMemories() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [selectedStop, setSelectedStop] = useState(null);

  useEffect(() => {
    axios.get(`${API}/memories`).then(response => {
      const records = Array.isArray(response.data) ? response.data : [];
      setMemories(records);
      setSelected(records[0] || null);
    }).catch(requestError => {
      setError(requestError.response?.data?.message || 'Could not load verified trip memories.');
    }).finally(() => setLoading(false));
  }, []);

  const media = useMemo(() => selected?.media || [], [selected]);
  return <div className="wi-app wi-memories-page">
    <header className="wi-nav"><Link to="/" className="wi-brand" aria-label="WanderIndia home"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span><small>FIND YOUR KIND OF INDIA</small></span></Link><Link className="wi-nav-cta" to="/">Back to trips <span>↗</span></Link></header>
    <main>
      <section className="wi-memories-hero"><div className="wi-eyebrow wi-eyebrow-dark">TRIP MEMORIES · REAL EXPERIENCES</div><h1>Journeys that<br/><em>actually happened.</em></h1><p>Verified stories, media and visited stops from previous travellers. Historical memories are kept separate from upcoming package itineraries.</p></section>
      {loading && <div className="wi-detail-state"><p>Loading verified memories…</p></div>}
      {!loading && error && <div className="wi-memory-empty"><h2>Memories unavailable</h2><p>{error}</p></div>}
      {!loading && !error && !memories.length && <section className="wi-memory-empty"><span>✦</span><h2>Real stories belong here.</h2><p>No previous trip memories have been verified and published yet. WanderIndia will not invent travel history or use unverified media.</p><Link className="wi-nav-cta" to="/">Explore upcoming trips ↗</Link></section>}
      {!loading && !error && memories.length > 0 && <section className="wi-memories-content"><aside className="wi-memory-list" aria-label="Verified trip memories">{memories.map(memory => <button key={memory._id} className={selected?._id === memory._id ? 'active' : ''} onClick={() => { setSelected(memory); setSelectedStop(null); }}><strong>{memory.title}</strong><span>{memory.destination} · {formatDate(memory.tripStart)}</span></button>)}</aside><div className="wi-memory-detail"><div className="wi-memory-detail-head"><div><div className="wi-eyebrow wi-eyebrow-dark">VERIFIED EXPERIENCE</div><h2>{selected.title}</h2><p>{selected.destination} · {formatDate(selected.tripStart)} – {formatDate(selected.tripEnd)}</p></div><small>{selected.sourceNote}</small></div><p className="wi-memory-description">{selected.description}</p><blockquote>{selected.experience}</blockquote><div className="wi-memory-media">{media.map(item => item.type === 'video' ? <article key={item._id}><div className="wi-video-frame"><iframe src={item.url} title={item.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div><h3>{item.title}</h3><small>{item.creator} · {item.attribution}</small></article> : <article key={item._id}><img src={item.url} alt={item.title} loading="lazy"/><h3>{item.title}</h3><small>{item.attribution}</small></article>)}</div>{!media.length && <p className="wi-detail-muted">No verified media has been attached to this memory yet.</p>}<h3 className="wi-memory-map-title">Historical memory map</h3><p className="wi-detail-muted">These are actual visited stops from this memory, not planned itinerary locations.</p><MemoryMap memory={selected} selectedStop={selectedStop} setSelectedStop={setSelectedStop}/>{selectedStop && <div className="wi-memory-stop"><strong>{selectedStop.name}</strong><p>{selectedStop.description || 'No description provided.'}</p>{selectedStop.visitedOn && <small>Visited {formatDate(selectedStop.visitedOn)}</small>}</div>}</div></section>}
    </main>
  </div>;
}
