import axios from 'axios';

export const API_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL + '/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !original.url.includes('/auth/')) {
      original._retry = true;
      try {
        const { data } = await axios.post(API_URL + '/api/auth/refresh', {}, { withCredentials: true });
        localStorage.setItem('accessToken', data.accessToken);
        original.headers.Authorization = 'Bearer ' + data.accessToken;
        return api(original);
      } catch (e) {
        localStorage.removeItem('accessToken');
      }
    }
    return Promise.reject(error);
  }
);

export default api;