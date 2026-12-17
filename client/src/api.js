import axios from "axios";

// The address of the backend.
// On the live site it comes from the VITE_API_URL setting (we add it on Vercel later).
// On your laptop that setting does not exist, so it uses localhost.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Before every request: add the saved login token, if there is one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// After every reply: if the token is missing or expired (401),
// forget it and go to the login page.
// The login and register pages are skipped, so a wrong password does not reload them.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      if (
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/register"
      ) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
