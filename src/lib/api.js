import axios from 'axios';
import { toast } from 'sonner';

const api = axios.create({ baseURL: '/api' });

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const msg = err.response?.data?.message || err.message;
    toast.error(msg);
    return Promise.reject(err);
  },
);

export async function get(path, params) {
  const { data } = await api.get(path, { params });
  return data;
}

export async function post(path, body) {
  const { data } = await api.post(path, body);
  return data;
}

export async function put(path, body) {
  const { data } = await api.put(path, body);
  return data;
}

export async function patch(path, body) {
  const { data } = await api.patch(path, body);
  return data;
}

export async function del(path) {
  const { data } = await api.delete(path);
  return data;
}

export async function postForm(path, formData) {
  const { data } = await api.post(path, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export default api;