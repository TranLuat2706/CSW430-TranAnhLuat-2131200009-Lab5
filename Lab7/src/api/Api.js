import axios from 'axios';
import { getToken } from "../utils/storage";

const API_BASE_URL = 'https://kami-backend-5rs0.onrender.com';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getCustomerById = (id) =>
    api.get(`/Customers/${id}`);

export const updateCustomer = async (id, data) => {
    const token = await getToken();

    return api.put(`/customers/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const deleteCustomer = async (id) => {
  const token = await getToken();
  return api.delete(`/customers/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const addTransaction = async (data) => {
  const token = await getToken();

  return api.post(`/transactions`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const cancelTransaction = (id) =>
    api.delete(`/transactions/${id}`);

export const loginRequest = async (phone, password) => {
    try {
        const payload = { phone, password }; 
        const response = await api.post('/auth', payload);
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data?.message || 'Server: ${err.response.status}');
        }
        throw new Error(err.message || 'Network error');
    }
};

export default api;