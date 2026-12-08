import React, { useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const empty = { title: '', destination: '', tripStart: '', tripEnd: '', description: '', experience: '', sourceNote: '', media: '[]', stops: '[]' };

export default function MemoryManagement({ data, auth, act, deleteItem }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const create = event => {
    event.preventDefault();
    setError('');
    let media;
    let stops;
    try {
      media = JSON.parse(form.media);
      stops = JSON.parse(form.stops);
      if (!Array.isArray(media) || !Array.isArray(stops)) throw new Error('Memory media and visited stops must both be JSON arrays.');
    } catch (parseError) {
      setError(parseError.message || 'Enter valid JSON arrays for media and visited stops.');
      return;
    }
    act(() => axios.post(`${API}/admin/memories`, { ...form, media, stops }, auth), 'Trip memory saved as a draft.').then(() => setForm(empty));
  };
  const update = (id, patch, message) => act(() => axios.patch(`${API}/admin/memories/${id}`, patch, auth), message);
  return <div className="wa-two-col"><section className="wa-panel"><PanelHead title="Add a trip memory" subtitle="Draft only until every source, right and visited stop is verified."/>{error && <p className="wa-form-error" role="alert">{error}</p>}<form className="wa-package-form" onSubmit={create}><label>Memory title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Owner-provided journey"/></label><label>Destination<input required value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})}/></label><label>Trip start<input required type="date" value={form.tripStart} onChange={e=>setForm({...form,tripStart:e.target.value})}/></label><label>Trip end<input required type="date" value={form.tripEnd} onChange={e=>setForm({...form,tripEnd:e.target.value})}/></label><label className="wa-full">Description<textarea required rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label className="wa-full">Experience quote / story<textarea required rows="3" value={form.experience} onChange={e=>setForm({...form,experience:e.target.value})}/></label><label className="wa-full">Source and permission note<textarea required rows="3" value={form.sourceNote} onChange={e=>setForm({...form,sourceNote:e.target.value})} placeholder="Owner permission, source URL, licence evidence, checked date"/></label><label className="wa-full">Media JSON<textarea required rows="4" value={form.media} onChange={e=>setForm({...form,media:e.target.value})} placeholder='[{"type":"photo","url":"...","title":"...","sourceUrl":"...","licence":"...","attribution":"...","rightsStatus":"owner-provided"}]'/></label><label className="wa-full">Visited stops JSON<textarea required rows="4" value={form.stops} onChange={e=>setForm({...form,stops:e.target.value})} placeholder='[{"name":"...","latitude":0,"longitude":0,"description":"..."}]'/></label><button className="wa-primary">Save verified-content draft ↗</button></form></section><section className="wa-panel"><PanelHead title="Memory review queue" subtitle={`${data?.memories?.length || 0} records · unpublished until verified`}/>{(data?.memories || []).length ? data.memories.map(memory => <article className="wa-review-row" key={memory._id}><h4>{memory.title}</h4><p>{memory.destination} · {memory.verificationStatus} · {memory.publicationStatus}</p><div className="wa-review-actions"><button onClick={() => update(memory._id,{verificationStatus:'verified'},'Memory marked verified.')}>Verify sources</button>{memory.verificationStatus==='verified'&&<button onClick={() => update(memory._id,{publicationStatus:'published'},'Memory published.')}>Publish</button>}<button onClick={() => deleteItem('memories',memory._id,'memory')}>Delete</button></div></article>) : <Empty title="No memory records yet" text="Add a source-backed draft only when real traveller media and visited stops are available."/>}</section></div>;
}

function PanelHead({ title, subtitle }) { return <div className="wa-panel-head"><div><h3>{title}</h3><p>{subtitle}</p></div></div>; }
function Empty({ title, text }) { return <div className="wa-empty"><span>✦</span><h3>{title}</h3><p>{text}</p></div>; }
