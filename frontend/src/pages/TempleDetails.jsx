import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import formatTime from '../formatTime.js';
const RATE = 0.05;

export default function TempleDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [temple, setTemple] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ devoteeName: '', phone: '', email: '', visitDate: '', category: '', quantity: 1 });

  useEffect(() => {
    api.get(`/temples/${id}`)
      .then((r) => {
        setTemple(r.data);
        setForm((f) => ({ ...f, category: r.data.categories[0]?.name || '' }));
      })
      .catch((e) => setError(errMsg(e)));
  }, [id]);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, devoteeName: user.name, email: user.email, phone: user.phone || '' }));
  }, [user]);

  if (error) return <div className="container py-5"><div className="alert alert-danger">{error}</div></div>;
  if (!temple) return <div className="container py-5">Loading...</div>;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const price = temple.categories.find((c) => c.name === form.category)?.price || 0;
  const subtotal = price * Number(form.quantity || 0);
  const charge = Math.round(subtotal * RATE * 100) / 100;
  const total = subtotal + charge;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/bookings', { ...form, templeId: temple._id, quantity: Number(form.quantity) });
      navigate('/my-bookings');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-7">
          {temple.image && <img src={temple.image} alt={temple.name} className="img-fluid rounded mb-3 w-100" style={{ maxHeight: 340, objectFit: 'cover' }} />}
          <h2>{temple.name}</h2>
          <p className="text-muted">{temple.location} | Open {formatTime(temple.openTime)} to {formatTime(temple.closeTime)}</p>
          <p>{temple.description}</p>

          <h5 className="mt-4">Darshan categories</h5>
          <ul className="list-group mb-3">
            {temple.categories.map((c) => (
              <li className="list-group-item d-flex justify-content-between" key={c.name}>
                <span>{c.name}</span><strong>₹{c.price} per ticket</strong>
              </li>
            ))}
          </ul>

          {temple.services?.length > 0 && (
            <>
              <h5>Darshan services</h5>
              <ul className="list-group">
                {temple.services.map((s, i) => (
                  <li className="list-group-item" key={i}><strong>{s.name}</strong><br /><span className="small text-muted">{s.description}</span></li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="col-lg-5">
          <div className="panel">
            <h4>Book darshan</h4>
            {!user && <div className="alert alert-warning">Please <Link to="/login">log in</Link> as a devotee to book.</div>}
            {user && user.role !== 'devotee' && <div className="alert alert-info">Only devotee accounts can book tickets.</div>}
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={submit}>
              <fieldset disabled={user?.role !== 'devotee'}>
                <div className="mb-2"><label className="form-label">Full name</label><input className="form-control" required value={form.devoteeName} onChange={set('devoteeName')} /></div>
                <div className="mb-2"><label className="form-label">Email</label><input type="email" className="form-control" required value={form.email} onChange={set('email')} /></div>
                <div className="mb-2"><label className="form-label">Phone</label><input className="form-control" required value={form.phone} onChange={set('phone')} /></div>
                <div className="mb-2"><label className="form-label">Visit date</label><input type="date" className="form-control" required min={new Date().toISOString().slice(0, 10)} value={form.visitDate} onChange={set('visitDate')} /></div>
                <div className="row">
                  <div className="col-8 mb-2">
                    <label className="form-label">Darshan category</label>
                    <select className="form-select" value={form.category} onChange={set('category')}>
                      {temple.categories.map((c) => <option key={c.name} value={c.name}>{c.name} (₹{c.price})</option>)}
                    </select>
                  </div>
                  <div className="col-4 mb-2">
                    <label className="form-label">Tickets</label>
                    <input type="number" min="1" max="10" className="form-control" value={form.quantity} onChange={set('quantity')} />
                  </div>
                </div>
                <table className="table table-sm mt-2">
                  <tbody>
                    <tr><td>Tickets</td><td className="text-end">₹{subtotal}</td></tr>
                    <tr><td>Convenience charge (5%)</td><td className="text-end">₹{charge}</td></tr>
                    <tr><th>Total</th><th className="text-end">₹{total}</th></tr>
                  </tbody>
                </table>
                <button className="btn btn-saffron w-100">Confirm booking</button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
