import api from './api';

export interface LoginData {
  email: string;
  password: string;
}

export const registerUser = (data:any) => api.post('/users/register', data);
export const loginUser = (data:LoginData) => api.post('/users/login', data);
export const getProfile = () => api.get('/users/profile');
