import React, { useState, useEffect, useCallback } from 'react';
import { getAllStudents, createStudent, updateStudent, deleteStudent, getStats } from './api';
import './App.css';

const DEPARTMENTS = [
  'Computer Science', 'Mathematics', 'Physics',
  'Chemistry', 'Biology', 'Engineering', 'Business', 'Arts'
];

const EMPTY_FORM = {
  name: '', email: '', rollNumber: '',
  department: '', year: '', gpa: '', phone: '', address: ''
};

// ── Small helpers ─────────────────────────────────────────────────────────────

function GpaBadge({ gpa }) {
  const val = parseFloat(gpa);
  const color = val >= 3.5 ? '#4ade80' : val >= 2.5 ? '#facc15' : '#f87171';
  return (
    <span className="gpa-badge" style={{ color, borderColor: color }}>
      {val.toFixed(2)}
    </span>
  );
}

function YearLabel({ year }) {
  const labels = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th' };
  return <span className="year-label">Year {labels[year] || year}</span>;
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className={`toast toast-${type}`}>
      <span>{type === 'success' ? '✓' : '✕'}</span>
      {message}
    </div>
  );
}

// ── StudentForm ───────────────────────────────────────────────────────────────

function StudentForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.rollNumber.trim()) e.rollNumber = 'Required';
    if (!form.department) e.department = 'Required';
    if (!form.year) e.year = 'Required';
    if (form.gpa && (parseFloat(form.gpa) < 0 || parseFloat(form.gpa) > 4))
      e.gpa = '0.0 – 4.0';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSubmit(form);
  };

  const Field = ({ label, name, type = 'text', as, children, ...rest }) => (
    <div className="field">
      <label>{label}</label>
      {as === 'select' ? (
        <select value={form[name]} onChange={ev => set(name, ev.target.value)} {...rest}>
          <option value="">Select…</option>
          {children}
        </select>
      ) : (
        <input
          type={type}
          value={form[name]}
          onChange={ev => set(name, ev.target.value)}
          {...rest}
        />
      )}
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="form-grid">
      <Field label="Full Name *" name="name" placeholder="e.g. Ahmed Khan" />
      <Field label="Email *" name="email" type="email" placeholder="ahmed@university.edu" />
      <Field label="Roll Number *" name="rollNumber" placeholder="e.g. CS-2021-042" />
      <Field label="Department *" name="department" as="select">
        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
      </Field>
      <Field label="Year *" name="year" as="select">
        {[1,2,3,4,5].map(y => <option key={y} value={y}>{y}{['st','nd','rd','th','th'][y-1]} Year</option>)}
      </Field>
      <Field label="GPA (0.0–4.0)" name="gpa" type="number" step="0.01" placeholder="3.50" />
      <Field label="Phone" name="phone" placeholder="+92 300 0000000" />
      <Field label="Address" name="address" placeholder="City, Country" />
      <div className="form-actions">
        <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? <span className="spinner" /> : (initial ? 'Update Student' : 'Add Student')}
        </button>
      </div>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────

function Modal({ title, children, onClose }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// ── StatsBar ──────────────────────────────────────────────────────────────────

function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <div className="stats-bar">
      <div className="stat-card">
        <div className="stat-value">{stats.totalStudents}</div>
        <div className="stat-label">Total Students</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{stats.activeStudents}</div>
        <div className="stat-label">Active</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{stats.avgGpa}</div>
        <div className="stat-label">Avg GPA</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{stats.byDepartment?.length || 0}</div>
        <div className="stat-label">Departments</div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [modal, setModal] = useState(null); // 'add' | { edit: student } | { confirm: id }
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, stRes] = await Promise.all([
        getAllStudents({ search, department: filterDept }),
        getStats()
      ]);
      setStudents(sRes.data.data);
      setStats(stRes.data.data);
    } catch {
      showToast('Failed to load data. Is the server running?', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, filterDept]);

  useEffect(() => { loadData(); }, [loadData]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => loadData(), 400);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line

  const handleAdd = async (form) => {
    setSaving(true);
    try {
      await createStudent(form);
      showToast('Student added successfully!');
      setModal(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add student', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      await updateStudent(modal.edit._id, form);
      showToast('Student updated successfully!');
      setModal(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update student', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteStudent(modal.confirm);
      showToast('Student deleted.');
      setModal(null);
      loadData();
    } catch (err) {
      showToast('Failed to delete student', 'error');
    }
  };

  const initials = (name) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const avatarColor = (name) => {
    const colors = ['#6366f1','#8b5cf6','#ec4899','#14b8a6','#f59e0b','#10b981','#3b82f6','#ef4444'];
    let hash = 0;
    for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">⬡</span>
            <div>
              <div className="logo-title">StudentBase</div>
              <div className="logo-sub">Management System</div>
            </div>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>
          + Add Student
        </button>
      </header>

      <main className="main">
        <StatsBar stats={stats} />

        {/* Search & Filter */}
        <div className="toolbar">
          <div className="search-wrap">
            <span className="search-icon">⌕</span>
            <input
              className="search-input"
              placeholder="Search name, email, roll number…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
          <select
            className="filter-select"
            value={filterDept}
            onChange={e => setFilterDept(e.target.value)}
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="loading-state">
            <div className="big-spinner" />
            <p>Loading students…</p>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎓</div>
            <h3>{search || filterDept ? 'No students match your filters' : 'No students yet'}</h3>
            <p>{search || filterDept ? 'Try adjusting your search or filters.' : 'Add your first student to get started.'}</p>
            {!search && !filterDept && (
              <button className="btn btn-primary" onClick={() => setModal('add')}>
                + Add First Student
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No.</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>GPA</th>
                  <th>Contact</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s._id}>
                    <td>
                      <div className="student-cell">
                        <div className="avatar" style={{ background: avatarColor(s.name) }}>
                          {initials(s.name)}
                        </div>
                        <div>
                          <div className="student-name">{s.name}</div>
                          <div className="student-email">{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><code className="roll">{s.rollNumber}</code></td>
                    <td><span className="dept-tag">{s.department}</span></td>
                    <td><YearLabel year={s.year} /></td>
                    <td><GpaBadge gpa={s.gpa} /></td>
                    <td className="contact-cell">{s.phone || <span className="muted">—</span>}</td>
                    <td>
                      <div className="action-btns">
                        <button
                          className="btn-icon btn-edit"
                          title="Edit"
                          onClick={() => setModal({ edit: s })}
                        >✎</button>
                        <button
                          className="btn-icon btn-delete"
                          title="Delete"
                          onClick={() => setModal({ confirm: s._id, name: s.name })}
                        >✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="table-footer">
              Showing <strong>{students.length}</strong> student{students.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}
      </main>

      {/* Add Modal */}
      {modal === 'add' && (
        <Modal title="Add New Student" onClose={() => setModal(null)}>
          <StudentForm onSubmit={handleAdd} onCancel={() => setModal(null)} loading={saving} />
        </Modal>
      )}

      {/* Edit Modal */}
      {modal?.edit && (
        <Modal title="Edit Student" onClose={() => setModal(null)}>
          <StudentForm
            initial={modal.edit}
            onSubmit={handleUpdate}
            onCancel={() => setModal(null)}
            loading={saving}
          />
        </Modal>
      )}

      {/* Confirm Delete */}
      {modal?.confirm && (
        <Modal title="Delete Student" onClose={() => setModal(null)}>
          <div className="confirm-body">
            <div className="confirm-icon">⚠</div>
            <p>Are you sure you want to delete <strong>{modal.name}</strong>?</p>
            <p className="confirm-sub">This action cannot be undone.</p>
            <div className="confirm-actions">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Yes, Delete</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
