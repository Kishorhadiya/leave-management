// Centralized API Configuration
// Reads VITE_API_URL from environment variables with fallback to http://localhost:5000

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export default API_BASE_URL;
export { API_BASE_URL };
