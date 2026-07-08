import { api } from './api';
import type { ApiResponse } from '@/types/api';

export interface ProfileData {
  name?: string;
  age?: number;
  gender?: string;
  occupation?: string;
  income?: string;
  state?: string;
  district?: string;
  education?: string;
  maritalStatus?: string;
  farmer?: boolean;
  student?: boolean;
  widow?: boolean;
  disability?: boolean;
  landOwner?: boolean;
  preferredLanguage?: 'English' | 'Hindi' | 'Marathi';
}

export async function fetchProfile() {
  const response = await api.get<ApiResponse<ProfileData>>('/profile');
  return response.data.data ?? {};
}

export async function saveProfile(profile: ProfileData) {
  const response = await api.put<ApiResponse<ProfileData>>('/profile', profile);
  return response.data.data;
}
