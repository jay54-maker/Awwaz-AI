import { api } from './api';
import type { ApiResponse } from '@/types/api';

interface AuthPayload {
  token: string;
  user?: {
    name: string;
    email: string;
  };
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput extends LoginInput {
  name: string;
}

export async function loginRequest(input: LoginInput) {
  const response = await api.post<ApiResponse<AuthPayload>>('/auth/login', input);
  return response.data;
}

export async function signupRequest(input: SignupInput) {
  const response = await api.post<ApiResponse<AuthPayload>>('/auth/signup', input);
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await api.get<ApiResponse<{ user: { name: string; email: string } }>>('/auth/me');
  return response.data;
}

export async function logoutRequest() {
  const response = await api.post<ApiResponse<null>>('/auth/logout');
  return response.data;
}
