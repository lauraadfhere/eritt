const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Token management
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('authToken');
}

export function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('authToken', token);
}

export function clearToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
}

// API request helper
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const url = `${API_BASE_URL}${endpoint}`;

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
}

// Auth API calls
export const authApi = {
  async login(email: string, password: string): Promise<{ token: string; user: any }> {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'PATIENT' | 'DOCTOR';
    phoneNumber?: string;
    specialization?: string[];
    licenseNumber?: string;
  }): Promise<{ token: string; user: any }> {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getCurrentUser(): Promise<any> {
    return apiRequest('/auth/me');
  },

  async logout(): Promise<void> {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.warn('Logout API call failed:', error);
    } finally {
      clearToken();
    }
  },

  async requestPasswordReset(email: string): Promise<void> {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password: newPassword }),
    });
  },
};

// Dashboard API calls
export const dashboardApi = {
  async getPatientDashboard(): Promise<any> {
    return apiRequest('/dashboard/patient');
  },

  async getDoctorDashboard(): Promise<any> {
    return apiRequest('/dashboard/doctor');
  },

  async getAdminDashboard(): Promise<any> {
    return apiRequest('/dashboard/admin');
  },
};

// Consultation API calls
export const consultationApi = {
  async createRequest(data: {
    requestType: 'DOCTOR_SELECT' | 'MANUAL_REVIEW';
    doctorId?: string;
    specialization: string;
    consultationType: 'VIDEO' | 'VOICE' | 'CHAT';
    preferredDate?: string;
    reason: string;
    consentAccepted: boolean;
    privacyPolicyAccepted: boolean;
    fileSharingConsent: boolean;
  }): Promise<{ consultationRequestId: string }> {
    return apiRequest('/consultation-requests', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getRequests(role: 'patient' | 'doctor'): Promise<any[]> {
    return apiRequest(`/consultation-requests/${role}`);
  },

  async getRequest(id: string): Promise<any> {
    return apiRequest(`/consultation-requests/${id}`);
  },

  async updateRequest(id: string, data: any): Promise<any> {
    return apiRequest(`/consultation-requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async acceptRequest(id: string, quotedPrice?: number): Promise<any> {
    return apiRequest(`/consultation-requests/${id}/accept`, {
      method: 'POST',
      body: JSON.stringify({ quotedPrice }),
    });
  },

  async rejectRequest(id: string, reason: string): Promise<any> {
    return apiRequest(`/consultation-requests/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
};

// Doctors API calls
export const doctorsApi = {
  async search(params: {
    specialization?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ doctors: any[]; total: number; totalPages: number }> {
    const searchParams = new URLSearchParams();
    if (params.specialization) searchParams.append('specialization', params.specialization);
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    
    return apiRequest(`/doctors?${searchParams}`);
  },

  async getById(id: string): Promise<any> {
    return apiRequest(`/doctors/${id}`);
  },

  async getProfile(): Promise<any> {
    return apiRequest('/doctors/profile');
  },

  async updateProfile(data: any): Promise<any> {
    return apiRequest('/doctors/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// File upload API
export const uploadApi = {
  async uploadFile(file: File, consultationId: string): Promise<{ fileId: string; url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('consultationRequestId', consultationId);

    const token = getToken();
    return fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    }).then(res => {
      if (!res.ok) throw new Error(`Upload failed: ${res.statusText}`);
      return res.json();
    });
  },
};