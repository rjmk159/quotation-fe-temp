import axios from "axios";

const api = axios.create({
  // baseURL: "http://localhost:6060/api",
  baseURL: "https://quotation-backend-hjv3.onrender.com/api",
  timeout: 120000,
});

export function setAuthToken(token: string | null) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export default api;
