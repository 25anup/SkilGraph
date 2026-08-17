const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Helper to perform fetch requests and handle response errors.
 */
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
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
  
  // Candidates
  getCandidates: () => apiRequest('/candidates'),
  getCandidateById: (id) => apiRequest(`/candidates/${id}`),
  getCandidateSkills: (id) => apiRequest(`/candidates/${id}/skills`),
  getRecommendations: (id) => apiRequest(`/candidates/${id}/recommendations`),
  getSimilarCandidates: (id) => apiRequest(`/candidates/${id}/similar`),
  getSkillGap: (candidateId, jobId) => apiRequest(`/candidates/${candidateId}/jobs/${jobId}/skill-gap`),
  
  // Jobs
  getJobs: () => apiRequest('/jobs'),
  getJobById: (id) => apiRequest(`/jobs/${id}`),
  
  // Companies
  getCompanies: () => apiRequest('/companies'),
  
  // Skills
  getSkills: () => apiRequest('/skills'),
  getRelatedSkills: (id) => apiRequest(`/skills/${id}/related`),
};

export default api;
