import axios from 'axios';

const API = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Handle 401 responses (token expired)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ---- AUTH ----
export const authAPI = {
  signup: (data) => API.post('/auth/signup', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// ---- PROJECTS ----
export const projectAPI = {
  getAll: (params) => API.get('/projects', { params }),
  getOne: (id) => API.get(`/projects/${id}`),
  create: (data) => API.post('/projects', data),
  update: (id, data) => API.put(`/projects/${id}`, data),
  delete: (id) => API.delete(`/projects/${id}`),
  addMember: (id, userId) => API.post(`/projects/${id}/members`, { userId }),
  removeMember: (id, userId) => API.delete(`/projects/${id}/members/${userId}`),
};

// ---- TASKS ----
export const taskAPI = {
  getAll: (params) => API.get('/tasks', { params }),
  getOne: (id) => API.get(`/tasks/${id}`),
  create: (data) => API.post('/tasks', data),
  update: (id, data) => API.put(`/tasks/${id}`, data),
  delete: (id) => API.delete(`/tasks/${id}`),
  updateStatus: (id, status) => API.patch(`/tasks/${id}/status`, { status }),
  uploadAttachment: (id, formData) => API.post(`/tasks/${id}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteAttachment: (id, attachmentId) => API.delete(`/tasks/${id}/attachments/${attachmentId}`),
  toggleTimer: (id) => API.patch(`/tasks/${id}/timer`),
};

// ---- USERS ----
export const userAPI = {
  getAll: (params) => API.get('/users', { params }),
  updateProfile: (data) => API.put('/users/profile', data),
  getNotifications: () => API.get('/users/notifications'),
  markNotificationsRead: () => API.put('/users/notifications/read'),
};

// ---- DASHBOARD ----
export const dashboardAPI = {
  getStats: () => API.get('/dashboard'),
};

// ---- ATTENDANCE ----
export const attendanceAPI = {
  mark: () => API.post('/attendance'),
  getAll: (params) => API.get('/attendance', { params }),
  getProductivity: () => API.get('/attendance/productivity'),
};

// ---- AI ASSISTANT ----
export const aiAPI = {
  generateTask: (title) => API.post('/ai/generate-task', { title }),
};

export default API;
