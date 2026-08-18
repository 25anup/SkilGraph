const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = rawApiUrl.endsWith('/api')
  ? rawApiUrl.replace(/\/+$/, '')
  : `${rawApiUrl.replace(/\/+$/, '')}/api`;

/**
 * Token management helpers
 */
export function getAuthToken() {
  return localStorage.getItem('skillgraph_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('skillgraph_token', token);
  } else {
    localStorage.removeItem('skillgraph_token');
  }
}

export function clearAuthToken() {
  localStorage.removeItem('skillgraph_token');
  localStorage.removeItem('skillgraph_user');
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('skillgraph_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem('skillgraph_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('skillgraph_user');
  }
}

/**
 * Helper to perform fetch requests with auto-auth headers and handle response errors.
 */
async function apiRequest(endpoint, options = {}) {
  try {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.message || `Request failed with status ${response.status}`);
      error.status = response.status;
      error.errorKey = errorData.error;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  getHealth: () => apiRequest('/health'),

  // ---------------- Authentication ----------------
  signupCandidate: (data) => apiRequest('/auth/candidate/signup', { method: 'POST', body: JSON.stringify(data) }),
  loginCandidate: (data) => apiRequest('/auth/candidate/login', { method: 'POST', body: JSON.stringify(data) }),
  signupHr: (data) => apiRequest('/auth/hr/signup', { method: 'POST', body: JSON.stringify(data) }),
  loginHr: (data) => apiRequest('/auth/hr/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => apiRequest('/auth/me'),

  // ---------------- Authenticated Candidate Actions ----------------
  getMyProfile: () => apiRequest('/candidates/me/profile'),
  updateMyProfile: (data) => apiRequest('/candidates/me/profile', { method: 'PUT', body: JSON.stringify(data) }),
  getMySkills: () => apiRequest('/candidates/me/skills'),
  addMySkill: (data) => apiRequest('/candidates/me/skills', { method: 'POST', body: JSON.stringify(data) }),
  updateMySkill: (skillId, data) => apiRequest(`/candidates/me/skills/${skillId}`, { method: 'PUT', body: JSON.stringify(data) }),
  removeMySkill: (skillId) => apiRequest(`/candidates/me/skills/${skillId}`, { method: 'DELETE' }),
  applyToJob: (jobId, data = {}) => apiRequest(`/candidates/me/apply/${jobId}`, { method: 'POST', body: JSON.stringify(data) }),
  getMyApplications: () => apiRequest('/candidates/me/applications'),
  getMyRecommendations: () => apiRequest('/candidates/me/recommendations'),

  // ---------------- HR Actions ----------------
  createJob: (data) => apiRequest('/hr/jobs', { method: 'POST', body: JSON.stringify(data) }),
  updateJob: (id, data) => apiRequest(`/hr/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  closeJob: (id) => apiRequest(`/hr/jobs/${id}`, { method: 'DELETE' }),
  getHrJobs: () => apiRequest('/hr/jobs'),
  getBestCandidatesForJob: (jobId) => apiRequest(`/hr/jobs/${jobId}/candidates`),
  getJobApplications: (jobId) => apiRequest(`/hr/jobs/${jobId}/applications`),
  updateApplicationStatus: (applicationId, status) => apiRequest(`/hr/applications/${applicationId}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  searchCandidates: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/hr/search/candidates?${qs}`);
  },

  // ---------------- Public / General ----------------
  getCandidates: () => apiRequest('/candidates'),
  getCandidateById: (id) => apiRequest(`/candidates/${id}`),
  getCandidateSkills: (id) => apiRequest(`/candidates/${id}/skills`),
  getRecommendations: (id) => apiRequest(`/candidates/${id}/recommendations`),
  getSimilarCandidates: (id) => apiRequest(`/candidates/${id}/similar`),
  getSkillGap: (candidateId, jobId) => apiRequest(`/candidates/${candidateId}/jobs/${jobId}/skill-gap`),

  // Jobs, Companies, Skills
  getJobs: () => apiRequest('/jobs'),
  getJobById: (id) => apiRequest(`/jobs/${id}`),
  getCompanies: () => apiRequest('/companies'),
  getSkills: () => apiRequest('/skills'),
  getRelatedSkills: (id) => apiRequest(`/skills/${id}/related`),
};

export default api;
