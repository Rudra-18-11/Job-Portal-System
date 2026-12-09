const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const TOKEN_STORAGE_KEY = 'jobportal_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiError extends Error {
  constructor(message, status, fieldErrors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request(path, { method = 'GET', body = null, auth = true } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      `Cannot connect to backend API at ${API_BASE}. Make sure the Spring Boot server is running on port 8080.`,
      0,
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && data.message) ||
      (typeof data === 'string' && data) ||
      `Request failed with status ${response.status}`;
    const fieldErrors = data && typeof data === 'object' ? data.fieldErrors || null : null;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return data;
}

export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request('/auth/me'),
};

export const usersApi = {
  updateProfile: (payload) => request('/users/me', { method: 'PUT', body: payload }),
};

export const jobsApi = {
  browse: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        search.set(key, String(value).trim());
      }
    });
    const qs = search.toString();
    return request(`/jobs${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => request(`/jobs/${id}`),
  myJobs: () => request('/jobs/my'),
  create: (payload) => request('/jobs', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/jobs/${id}`, { method: 'PUT', body: payload }),
  updateStatus: (id, status) => request(`/jobs/${id}/status`, { method: 'PATCH', body: { status } }),
  remove: (id) => request(`/jobs/${id}`, { method: 'DELETE' }),
};

export const applicationsApi = {
  apply: (jobId, payload) => request(`/jobs/${jobId}/applications`, { method: 'POST', body: payload }),
  myApplications: () => request('/applications/me'),
  withdraw: (applicationId) => request(`/applications/${applicationId}`, { method: 'DELETE' }),
  forJob: (jobId) => request(`/jobs/${jobId}/applications`),
  updateStatus: (applicationId, status) =>
    request(`/applications/${applicationId}/status`, { method: 'PATCH', body: { status } }),
};
