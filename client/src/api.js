// One place for all calls to our backend.
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000/api" });

// Before every request, add the saved login token (if there is one)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Runs on every reply from the backend.
// If the backend says 401 (token missing or expired), forget the old token
// and send the user to the login page.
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
