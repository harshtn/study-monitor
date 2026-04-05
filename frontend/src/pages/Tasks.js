import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, X, Trash2, Check } from 'lucide-react';

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['todo', 'in-progress', 'done'];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', subject: '', priority: 'medium', dueDate: '', status: 'todo' });

  useEffect(() => {
    axios.get('/api/subjects').then(r => setSubjects(r.data));
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const { data } = await axios.get('/api/tasks');
    setTasks(data);
  };

  const save = async e => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.subject) delete payload.subject;
    const { data } = await axios.post('/api/tasks', payload);
    setTasks([data, ...tasks]);
    setShowModal(false);
    setForm({ title: '', description: '', subject: '', priority: 'medium', dueDate: '', status: 'todo' });
  };

  const toggle = async (task) => {
    const completed = !task.completed;
    const status = completed ? 'done' : 'todo';
    const { data } = await axios.put(`/api/tasks/${task._id}`, { completed, status });
    setTasks(tasks.map(t => t._id === task._id ? data : t));
  };

  const del = async (id) => {
    await axios.delete(`/api/tasks/${id}`);
    setTasks(tasks.filter(t => t._id !== id));
  };

  const filtered = tasks.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'done') return t.completed;
    if (filter === 'todo') return !t.completed && t.status === 'todo';
    if (filter === 'in-progress') return t.status === 'in-progress';
    if (filter === 'overdue') return !t.completed && t.dueDate && new Date(t.dueDate) < new Date();
    return true;
  });

  const isOverdue = (t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date();

  const priorityBadge = (p) => ({ low: 'badge-blue', medium: 'badge-yellow', high: 'badge-red' }[p]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">{tasks.filter(t => !t.completed).length} tasks remaining</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Task
        </button>
      </div>

      <div className="page-body">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-6" style={{ flexWrap: 'wrap' }}>
          {['all', 'todo', 'in-progress', 'done', 'overdue'].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>
              {f}
              <span style={{
                marginLeft: 4, background: 'rgba(255,255,255,0.15)',
                padding: '1px 6px', borderRadius: 100, fontSize: 11
              }}>
                {tasks.filter(t => {
                  if (f === 'all') return true;
                  if (f === 'done') return t.completed;
                  if (f === 'todo') return !t.completed && t.status === 'todo';
                  if (f === 'in-progress') return t.status === 'in-progress';
                  if (f === 'overdue') return !t.completed && t.dueDate && new Date(t.dueDate) < new Date();
                  return false;
                }).length}
              </span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <div className="empty-state-text">No tasks here</div>
              <div className="empty-state-sub">Add tasks to track your study goals</div>
              <button className="btn btn-primary mt-3" onClick={() => setShowModal(true)}><Plus size={15} /> Add Task</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map(task => (
              <div key={task._id} className={`task-item ${task.completed ? 'done' : ''}`}
                style={{ borderLeft: isOverdue(task) ? '3px solid var(--red)' : 'none' }}>
                <div className={`checkbox ${task.completed ? 'checked' : ''}`} onClick={() => toggle(task)}>
                  {task.completed && <Check size={12} color="white" strokeWidth={3} />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span style={{ fontSize: 15, fontWeight: 600, textDecoration: task.completed ? 'line-through' : 'none' }}>
                      {task.title}
                    </span>
                    <span className={`badge ${priorityBadge(task.priority)}`}>{task.priority}</span>
                    {isOverdue(task) && <span className="badge badge-red">⚠ Overdue</span>}
                    {task.status === 'in-progress' && <span className="badge badge-accent">In Progress</span>}
                  </div>
                  {task.description && <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 2 }}>{task.description}</div>}
                  <div className="flex items-center gap-3 mt-2" style={{ flexWrap: 'wrap' }}>
                    {task.subject && (
                      <span style={{ fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        {task.subject.icon} {task.subject.name}
                      </span>
                    )}
                    {task.dueDate && (
                      <span style={{ fontSize: 12, color: isOverdue(task) ? 'var(--red)' : 'var(--text-3)' }}>
                        📅 Due {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <button className="btn btn-danger btn-icon btn-sm" onClick={() => del(task._id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Add Task</h2>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form className="modal-form" onSubmit={save}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input className="form-input" placeholder="e.g. Complete chapter 5 exercises"
                  value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <input className="form-input" placeholder="More details..."
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select className="form-input" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                    <option value="">None</option>
                    {subjects.map(s => <option key={s._id} value={s._id}>{s.icon} {s.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                    {PRIORITIES.map(p => <option key={p} value={p} style={{ textTransform: 'capitalize' }}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" className="form-input"
                    value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
