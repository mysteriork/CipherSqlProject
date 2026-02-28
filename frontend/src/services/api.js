import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000
});

export const fetchAssignments = () => api.get('/assignments').then(r => r.data.data);

export const fetchAssignment = (id) => api.get(`/assignments/${id}`).then(r => r.data.data);

export const executeQuery = (assignmentId, sql, sessionId) =>
  api.post('/execute', { assignmentId, sql, sessionId }).then(r => r.data.data);

export const getHint = (assignmentId, userQuery, errorMessage) =>
  api.post('/hint', { assignmentId, userQuery, errorMessage }).then(r => r.data.data.hint);

export const fetchProgress = (sessionId) =>
  api.get(`/progress/${sessionId}`).then(r => r.data.data);

export const fetchAssignmentProgress = (sessionId, assignmentId) =>
  api.get(`/progress/${sessionId}/${assignmentId}`).then(r => r.data.data);
