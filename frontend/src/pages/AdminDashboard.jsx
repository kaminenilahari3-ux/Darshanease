import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('devotee');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const loadUsers = () => api.get('/admin/users', { params: { role } }).then((r) => setUsers(r.data)).catch((e) => setError(errMsg(e)));
  const loadStats = () => api.get('/admin/stats').then((r) => setStats(r.data)).catch((e) => setError(errMsg(e)));

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { loadUsers(); }, [role]);

  const save = async () => {
    try {
      await api.put(`/admin/users/${editing._id}`, editing);
      setEditing(null);
      loadUsers();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}?`)) return;
    await api.delete(`/admin/users/${u._id}`);
    loadUsers(); loadStats();
  };

  return (
    <div className="container py-4">
      <h2 className="mb-3">Admin dashboard</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3"><div className="stat"><small>Devotees</small><strong>{stats.users.devotee || 0}</strong></div></div>
          <div className="col-6 col-md-3"><div className="stat"><small>Organizers</small><strong>{stats.users.organizer || 0}</strong></div></div>
          <div className="col-6 col-md-3"><div className="stat"><small>Temples</small><strong>{stats.temples}</strong></div></div>
          <div className="col-6 col-md-3"><div className="stat"><small>Bookings / revenue</small><strong>{stats.bookings} / ₹{stats.revenue}</strong></div></div>
        </div>
      )}

      <div className="btn-group mb-3">
        <button className={`btn ${role === 'devotee' ? 'btn-maroon' : 'btn-outline-secondary'}`} onClick={() => setRole('devotee')}>Devotees</button>
        <button className={`btn ${role === 'organizer' ? 'btn-maroon' : 'btn-outline-secondary'}`} onClick={() => setRole('organizer')}>Organizers</button>
      </div>

      {!users.length && <p className="text-muted">No {role}s registered yet.</p>}
      <div className="table-responsive">
        {users.length > 0 && (
          <table className="table bg-white align-middle">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  {editing?._id === u._id ? (
                    <>
                      <td><input className="form-control form-control-sm" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></td>
                      <td><input className="form-control form-control-sm" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></td>
                      <td><input className="form-control form-control-sm" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-saffron me-2" onClick={save}>Save</button>
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditing(null)}>Cancel</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{u.name}</td><td>{u.email}</td><td>{u.phone}</td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-maroon me-2" onClick={() => setEditing(u)}>Edit</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => remove(u)}>Delete</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
