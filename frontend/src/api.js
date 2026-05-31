import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ── Students ──────────────────────────────────────────────────────────────────

export const getAllStudents = (params = {}) =>
  api.get('/students', { params });

export const getStudentById = (id) =>
  api.get(`/students/${id}`);

export const createStudent = (data) =>
  api.post('/students', data);

export const updateStudent = (id, data) =>
  api.put(`/students/${id}`, data);

export const deleteStudent = (id) =>
  api.delete(`/students/${id}`);

export const getStats = () =>
  api.get('/students/stats');
