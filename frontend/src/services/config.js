// config.js - API URL configuration
export const API_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const getApiUrl = () => {
  // For production (Render), use your backend URL
  if (process.env.NODE_ENV === 'production') {
    // IMPORTANT: Replace this with your actual backend URL after deployment
    return 'https://your-backend-name.onrender.com/api';
  }
  // For development
  return 'http://localhost:5000/api';
};

export const API_URL = getApiUrl();

// Usage example in your API calls:
// fetch(${API_URL}/crops)
