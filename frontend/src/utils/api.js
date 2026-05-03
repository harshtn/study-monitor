const BACKEND_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
const API_BASE_URL = `${BACKEND_BASE_URL.replace(/\/$/, '')}/api`;

export { API_BASE_URL, BACKEND_BASE_URL };