import apiClient from '../api/client';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export interface LoginResponse {
  accessToken?: string;
  token: string;
  user: AuthUser;
}

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', { email, password });
    const token = response.accessToken ?? response.token;
    if (!token) {
      throw new Error('Resposta de login inválida');
    }
    return {
      ...response,
      token,
      user: response.user ?? { id: '', name: '', email },
    };
  },
};
