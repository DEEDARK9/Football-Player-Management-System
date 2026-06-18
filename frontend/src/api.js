import axios from 'axios';

// create axios instance with base URL pointing to our backend
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// automatically attach token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
