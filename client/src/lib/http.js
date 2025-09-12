import axios from 'axios';
const base = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';
export const http = axios.create({
  baseURL: base,
  withCredentials: true,
});