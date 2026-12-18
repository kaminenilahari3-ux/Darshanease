import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'devotee' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate(data.user.role === 'organizer' ? '/organizer' : '/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 480 }}>
      <div className="panel">
        <h3>Create account</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-2"><label className="form-label">Full name</label><input className="form-control" required value={form.name} onChange={set('name')} /></div>
          <div className="mb-2"><label className="form-label">Email</label><input type="email" className="form-control" required value={form.email} onChange={set('email')} /></div>
          <div className="mb-2"><label className="form-label">Phone</label><input className="form-control" value={form.phone} onChange={set('phone')} /></div>
          <div className="mb-2"><label className="form-label">Password (6+ characters)</label><input type="password" minLength="6" className="form-control" required value={form.password} onChange={set('password')} /></div>
          <div className="mb-3">
            <label className="form-label">I am a</label>
            <select className="form-select" value={form.role} onChange={set('role')}>
              <option value="devotee">Devotee</option>
              <option value="organizer">Temple organizer</option>
            </select>
          </div>
          <button className="btn btn-maroon w-100">Sign up</button>
        </form>
        <p className="mt-3 mb-0 small">Already registered? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  );
}
