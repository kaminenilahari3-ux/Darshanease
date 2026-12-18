import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import formatTime from '../formatTime.js';
export default function Temples() {
  const [temples, setTemples] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (query = '') => {
    setLoading(true);
    api.get('/temples', { params: { q: query } })
      .then((r) => setTemples(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  };
  useEffect(() => load(), []);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Book your darshan without the queue</h1>
          <p className="lead mb-4">Pick a temple, choose Normal or VIP darshan, and get a confirmation with a QR code.</p>
          <form className="d-flex gap-2" style={{ maxWidth: 520 }} onSubmit={(e) => { e.preventDefault(); load(q); }}>
            <input className="form-control" placeholder="Search by temple or city" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn btn-saffron">Search</button>
          </form>
        </div>
      </section>

      <div className="container py-4">
        {error && <div className="alert alert-danger">{error}</div>}
        {loading && <p>Loading temples...</p>}
        {!loading && !temples.length && !error && <p>No temples found. Try another search, or check back after organizers add temples.</p>}
        <div className="row g-4">
          {temples.map((t) => (
            <div className="col-12 col-sm-6 col-lg-4" key={t._id}>
              <div className="card temple-card">
                {t.image ? <img src={t.image} alt={t.name} /> : <div className="temple-placeholder">{t.name}</div>}
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{t.name}</h5>
                  <p className="text-muted mb-1">{t.location}</p>
                 <p className="small mb-3">Open {formatTime(t.openTime)} to {formatTime(t.closeTime)}</p>
                 <div className="d-flex flex-wrap gap-2 mb-3">
                  {t.categories.map((c) => (
                   <span key={c.name} className="badge text-bg-light border text-wrap text-start fw-normal">
                    {c.name}: <strong>{c.price === 0 ? 'Free' : `₹${c.price}`}</strong>
                   </span>
                 ))}
                 </div>
                  <Link to={`/temples/${t._id}`} className="btn btn-maroon mt-auto">View and book</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
