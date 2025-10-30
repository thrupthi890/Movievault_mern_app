import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// Attach token to every request
API.interceptors.request.use(req => {
  const token = localStorage.getItem('token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Auth
export const registerUser = (data) => API.post('/users/register', data);
export const loginUser = (data) => API.post('/users/login', data);

// Favorites
export const addFavorite = (movie) => API.post('/favorites', movie);
export const getFavorites = () => API.get('/favorites');
export const deleteFavorite = (id) => API.delete(`/favorites/${id}`);
