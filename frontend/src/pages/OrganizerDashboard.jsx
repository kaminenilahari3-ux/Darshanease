import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

const empty = { name: '', location: '', description: '', openTime: '06:00', closeTime: '20:00' };

export default function OrganizerDashboard() {
  const [temples, setTemples] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState([]);
  const [form, setForm] = useState(empty);
  const [categories, setCategories] = useState([{ name: 'Normal Darshan', price: 0 }, { name: 'VIP Darshan', price: 300 }]);
  const [services, setServices] = useState([]);
  const [image, setImage] = useState(null);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = () => {
    api.get('/temples/mine/list').then((r) => setTemples(r.data)).catch((e) => setError(errMsg(e)));
    api.get('/bookings/organizer').then((r) => setBookings(r.data));
    api.get('/bookings/organizer/stats').then((r) => setStats(r.data));
  };
  useEffect(load, []);

  const reset = () => {
    setForm(empty); setServices([]); setImage(null); setEditId(null);
    setCategories([{ name: 'Normal Darshan', price: 0 }, { name: 'VIP Darshan', price: 300 }]);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('categories', JSON.stringify(categories.map((c) => ({ ...c, price: Number(c.price) }))));
    fd.append('services', JSON.stringify(services));
    if (image) fd.append('image', image);
    try {
      if (editId) await api.put(`/temples/${editId}`, fd);
      else await api.post('/temples', fd);
      setMessage(editId ? 'Temple updated' : 'Temple created');
      reset(); load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const edit = (t) => {
    setEditId(t._id);
    setForm({ name: t.name, location: t.location, description: t.description, openTime: t.openTime, closeTime: t.closeTime });
    setCategories(t.categories.map(({ name, price }) => ({ name, price })));
    setServices((t.services || []).map(({ name, description }) => ({ name, description })));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this temple and its bookings?')) return;
    await api.delete(`/temples/${id}`);
    load();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const upd = (list, setList, i, k) => (e) => setList(list.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)));

  return (
    <div className="container py-4">
      <h2 className="mb-3">Organizer dashboard</h2>

      <div className="row g-3 mb-4">
        {stats.map((s) => (
          <div className="col-md-4" key={s.name}>
            <div className="stat"><small>{s.name}</small><strong>₹{s.revenue}</strong><small>{s.bookings} bookings, {s.tickets} tickets</small></div>
          </div>
        ))}
        {!stats.length && <div className="col-12"><p className="text-muted">Revenue per temple will appear here after your first booking.</p></div>}
      </div>

      <div className="panel mb-4">
        <h4>{editId ? 'Edit temple' : 'Add a temple'}</h4>
        {error && <div className="alert alert-danger">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        <form onSubmit={submit}>
          <div className="row g-2">
            <div className="col-md-6"><label className="form-label">Temple name</label><input className="form-control" required value={form.name} onChange={set('name')} /></div>
            <div className="col-md-6"><label className="form-label">Location</label><input className="form-control" required value={form.location} onChange={set('location')} /></div>
            <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" rows="3" value={form.description} onChange={set('description')} /></div>
            <div className="col-6 col-md-3"><label className="form-label">Opens</label><input type="time" className="form-control" value={form.openTime} onChange={set('openTime')} /></div>
            <div className="col-6 col-md-3"><label className="form-label">Closes</label><input type="time" className="form-control" value={form.closeTime} onChange={set('closeTime')} /></div>
            <div className="col-md-6"><label className="form-label">Temple image (JPG, PNG, WEBP, up to 3 MB)</label><input type="file" accept="image/*" className="form-control" onChange={(e) => setImage(e.target.files[0])} /></div>
          </div>

          <h6 className="mt-3">Darshan categories and prices</h6>
          {categories.map((c, i) => (
            <div className="row g-2 mb-2" key={i}>
              <div className="col-7"><input className="form-control" placeholder="Category name" required value={c.name} onChange={upd(categories, setCategories, i, 'name')} /></div>
              <div className="col-3"><input type="number" min="0" className="form-control" placeholder="Price" required value={c.price} onChange={upd(categories, setCategories, i, 'price')} /></div>
              <div className="col-2"><button type="button" className="btn btn-outline-danger w-100" onClick={() => setCategories(categories.filter((_, j) => j !== i))}>Remove</button></div>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setCategories([...categories, { name: '', price: 0 }])}>Add category</button>

          <h6 className="mt-3">Darshan services</h6>
          {services.map((s, i) => (
            <div className="row g-2 mb-2" key={i}>
              <div className="col-4"><input className="form-control" placeholder="Service name" required value={s.name} onChange={upd(services, setServices, i, 'name')} /></div>
              <div className="col-6"><input className="form-control" placeholder="Short description" value={s.description} onChange={upd(services, setServices, i, 'description')} /></div>
              <div className="col-2"><button type="button" className="btn btn-outline-danger w-100" onClick={() => setServices(services.filter((_, j) => j !== i))}>Remove</button></div>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setServices([...services, { name: '', description: '' }])}>Add service</button>

          <div className="mt-4 d-flex gap-2">
            <button className="btn btn-saffron">{editId ? 'Save changes' : 'Create temple'}</button>
            {editId && <button type="button" className="btn btn-outline-secondary" onClick={reset}>Cancel</button>}
          </div>
        </form>
      </div>

      <h4>My temples</h4>
      {!temples.length && <p className="text-muted">You have not added a temple yet. Use the form above to create your first one.</p>}
      <div className="table-responsive mb-4">
        {temples.length > 0 && (
          <table className="table bg-white align-middle">
            <thead><tr><th>Name</th><th>Location</th><th>Categories</th><th></th></tr></thead>
            <tbody>
              {temples.map((t) => (
                <tr key={t._id}>
                  <td>{t.name}</td><td>{t.location}</td>
                  <td>{t.categories.map((c) => `${c.name} ₹${c.price}`).join(', ')}</td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-maroon me-2" onClick={() => edit(t)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(t._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <h4>Bookings for my temples</h4>
      {!bookings.length && <p className="text-muted">No bookings yet.</p>}
      <div className="table-responsive">
        {bookings.length > 0 && (
          <table className="table bg-white">
            <thead><tr><th>Temple</th><th>Devotee</th><th>Phone</th><th>Visit date</th><th>Darshan</th><th>Tickets</th><th>Total</th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.temple?.name}</td><td>{b.devoteeName}</td><td>{b.phone}</td>
                  <td>{new Date(b.visitDate).toLocaleDateString()}</td><td>{b.category}</td><td>{b.quantity}</td><td>₹{b.totalAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
