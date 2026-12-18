import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate({ devotee: '/', organizer: '/organizer', admin: '/admin' }[data.user.role]);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 440 }}>
      <div className="panel">
        <h3>Log in</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3"><label className="form-label">Email</label><input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="mb-3"><label className="form-label">Password</label><input type="password" className="form-control" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <button className="btn btn-maroon w-100">Log in</button>
        </form>
        <p className="mt-3 mb-0 small">New here? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}
