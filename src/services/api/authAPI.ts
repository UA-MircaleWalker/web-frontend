import { APIClient } from './client';
import { API_ENDPOINTS } from '@/utils/constants';
import { LoginRequest, RegisterRequest, AuthResponse } from '@/types/api';
import { User, UserProfile } from '@/types/user';

class AuthAPI {
  private client: APIClient;

  constructor() {
    this.client = new APIClient(API_ENDPOINTS.USER_SERVICE);
  }

  async login(credentials: LoginRequest) {
    return this.client.post<AuthResponse>('/auth/login', credentials);
  }

  async register(data: RegisterRequest) {
    return this.client.post<AuthResponse>('/auth/register', data);
  }

  async refreshToken(refreshToken: string) {
    return this.client.post<AuthResponse>('/auth/refresh', {
      refresh_token: refreshToken
    });
  }

  async logout() {
    return this.client.post('/auth/logout');
  }

  async getProfile() {
    return this.client.get<UserProfile>('/users/profile');
  }

  async updateProfile(data: Partial<User>) {
    return this.client.put<User>('/users/profile', data);
  }

  async getUserById(userId: string) {
    return this.client.get<User>(`/users/${userId}`);
  }
}

export const authAPI = new AuthAPI();