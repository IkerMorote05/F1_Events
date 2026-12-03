import axios from 'axios';

export const aiApi = axios.create({
  baseURL: `${(import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:3000').replace(/\/+$/, '')}/api/ai`,
  headers: {
    'Content-Type': 'application/json'
  }
});
