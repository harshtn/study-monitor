import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const COLORS = ['#7c6ff7','#22d3a0','#f06292','#ffd166','#60a5fa','#fb923c','#a78bfa','#34d399'];
const ICONS = ['📚','🔬','🧮','📝','🌍','💻','🎨','🏛️','⚗️','📐','🧪','📖','🎵','🏋️','🌱'];

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', icon: '📚', color: '#7c6ff7', targetHours: 10, description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    const { data } = await axios.get('/api/subjects');
    setSubjects(data);
  };

  const openModal = (subject = null) => {
    if (subject) {
      setEditing(subject);
      setForm({ name: subject.name, icon: subject.icon, color: subject.color, targetHours: subject.targetHours, description: subject.description });
    } else {
      setEditing(null);
      setForm({ name: '', icon: '📚', color: '#7c6ff7', targetHours: 10, description: '' });
    }
    setShowModal(true);
  };

  const save = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        const { data } = await axios.put(`/api/subjects/${editing._id}`, form);
        setSubjects(subjects.map(s => s._id === editing._id ? data : s));
      } else {
        const { data } = await axios.post('/api/subjects', form);
        setSubjects([data, ...subjects]);
      }
      setShowModal(false);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const deleteSubject = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    await axios.delete(`/api/subjects/${id}`);
    setSubjects(subjects.filter(s => s._id !== id));
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Subjects</h1>
          <p className="page-subtitle">Organize your study topics</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={16} /> Add Subject
        </button>
      </div>

      <div className="page-body">
        {subjects.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">📚</div>
              <div className="empty-state-text">No subjects yet</div>
              <div className="empty-state-sub">Add your first subject to start tracking</div>
              <button className="btn btn-primary mt-3" onClick={() => openModal()}><Plus size={15} /> Add Subject</button>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {subjects.map(s => (
              <div key={s._id} className="card" style={{ borderTop: `3px solid ${s.color}`, position: 'relative' }}>
                <div className="flex items-center justify-between mb-3">
                  <span style={{ fontSize: 32 }}>{s.icon}</span>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openModal(s)}><Edit2 size={14} /></button>
                    <button className="btn btn-danger btn-icon btn-sm" onClick={() => deleteSubject(s._id)}><Trash2 size={14} /></button>
                  </div>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{s.name}</h3>
                {s.description && <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 12 }}>{s.description}</p>}

                <div style={{ marginTop: 'auto' }}>
                  <div className="flex items-center justify-between mb-2" style={{ fontSize: 13, color: 'var(--text-2)' }}>
                    <span>Progress</span>
                    <span>{s.totalHours.toFixed(1)}h / {s.targetHours}h</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{
                      width: `${Math.min(100, (s.totalHours / s.targetHours) * 100)}%`,
                      background: s.color
                    }} />
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                    🎯 Target: {s.targetHours}h
                  </span>
                  {s.totalHours >= s.targetHours && (
                    <span className="badge badge-green">✓ Reached</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">{editing ? 'Edit Subject' : 'Add Subject'}</h2>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>

            <form className="modal-form" onSubmit={save}>
              <div className="form-group">
                <label className="form-label">Subject Name</label>
                <input className="form-input" placeholder="e.g. Mathematics" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">Icon</label>
                <div className="flex" style={{ flexWrap: 'wrap', gap: 8 }}>
                  {ICONS.map(icon => (
                    <button key={icon} type="button"
                      onClick={() => setForm({ ...form, icon })}
                      style={{
                        width: 36, height: 36, fontSize: 20,
                        border: `2px solid ${form.icon === icon ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: 8, background: 'var(--bg-3)', cursor: 'pointer'
                      }}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Color</label>
                <div className="flex" style={{ gap: 8 }}>
                  {COLORS.map(color => (
                    <button key={color} type="button"
                      onClick={() => setForm({ ...form, color })}
                      style={{
                        width: 28, height: 28, borderRadius: '50%', background: color, cursor: 'pointer',
                        border: form.color === color ? '3px solid white' : '3px solid transparent',
                        boxShadow: form.color === color ? `0 0 0 2px ${color}` : 'none'
                      }} />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Target Hours</label>
                <input type="number" className="form-input" min={1} max={500}
                  value={form.targetHours} onChange={e => setForm({ ...form, targetHours: +e.target.value })} />
              </div>

              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <input className="form-input" placeholder="Brief description..."
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : editing ? 'Update' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
