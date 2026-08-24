import { authApi, setToken, clearToken, getToken } from './client';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  profile?: {
    firstName: string;
    lastName: string;
    dateOfBirth?: string;
    gender?: string;
    phoneNumber?: string;
    address?: string;
    city?: string;
    country?: string;
    avatarUrl?: string;
  };
  patient?: {
    bloodType?: string;
    allergies?: string[];
    emergencyContact?: string;
  };
  doctor?: {
    licenseNumber: string;
    specialization: string[];
    qualifications: string[];
    experienceYears: number;
    consultationFee: number;
    bio?: string;
    languages: string[];
    rating: number;
    totalReviews: number;
    isVerified: boolean;
  };
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'PATIENT' | 'DOCTOR';
  phoneNumber?: string;
  specialization?: string[];
  licenseNumber?: string;
}

// Auth functions
export async function loginUser(email: string, password: string): Promise<User> {
  try {
    const response = await authApi.login(email, password);
    setToken(response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    return response.user;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Login failed');
  }
}

export async function registerUser(data: RegisterData): Promise<User> {
  try {
    const response = await authApi.register(data);
    setToken(response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    return response.user;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Registration failed');
  }
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const token = getToken();
    if (!token) return null;
    
    const user = await authApi.getCurrentUser();
    localStorage.setItem('user', JSON.stringify(user));
    return user;
  } catch (error) {
    console.warn('Failed to fetch current user:', error);
    clearToken();
    return null;
  }
}

export function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function logout(): void {
  authApi.logout();
  clearToken();
  localStorage.removeItem('user');
  
  // Redirect to home page
  if (typeof window !== 'undefined') {
    window.location.href = '/';
  }
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

export function hasRole(role: string): boolean {
  const user = getUser();
  return user?.role === role;
}

export function isPatient(): boolean {
  return hasRole('PATIENT');
}

export function isDoctor(): boolean {
  return hasRole('DOCTOR');
}

export function isAdmin(): boolean {
  return hasRole('ADMIN');
}

export function getUserDisplayName(user?: User | null): string {
  const u = user || getUser();
  if (!u) return 'User';
  
  if (u.profile?.firstName && u.profile?.lastName) {
    return `${u.profile.firstName} ${u.profile.lastName}`;
  }
  
  if (u.firstName && u.lastName) {
    return `${u.firstName} ${u.lastName}`;
  }
  
  return u.email || 'User';
}

export { getToken, setToken, clearToken };