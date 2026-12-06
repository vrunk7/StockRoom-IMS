import axios from 'axios';

// One shared Axios instance. Teammates import it too:
//   import api from '../../services/api';  ->  api.get('/suppliers')
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Turns any Axios error into a readable message for the UI.
export const getErrorMessage = (err) => {
  if (err.response && err.response.data && err.response.data.message) {
    return err.response.data.message; // message sent by our Express API
  }
  if (err.request) {
    return 'Cannot reach the server. Check that the backend is running on port 5000.';
  }
  return err.message || 'Something went wrong';
};

export default api;
