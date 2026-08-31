import axios from 'axios';

// Create axios instance with defaults
const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include auth token in requests
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle session expiration or unauthorized errors
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Only redirect to login for unauthorized errors that aren't login attempts
      const isLoginRequest = error.config.url.includes('signin') || error.config.url.includes('login');
      
      if (!isLoginRequest) {
        console.error('Authentication error. Redirecting to login page.');
        localStorage.removeItem('token');
        window.location.href = '/traveler-auth';
      }
    }
    
    return Promise.reject(error);
  }
);

export default instance;
