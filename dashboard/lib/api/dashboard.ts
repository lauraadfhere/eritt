import { dashboardApi } from './client';

export interface PatientDashboard {
  stats: {
    upcomingAppointments: number;
    activePrescriptions: number;
    recentConsultations: number;
    healthRecords: number;
  };
  upcomingAppointments: Array<{
    id: string;
    doctor: string;
    specialty: string;
    date: string;
    type: string;
    source: string;
    href: string;
  }>;
  recentConsultations: Array<{
    id: string;
    doctor: string;
    specialty: string;
    status: string;
    doctorResponse?: string;
    meetingUrl?: string;
    href: string;
  }>;
  myDoctors: Array<{
    id: string;
    name: string;
    specialty: string;
  }>;
  profile?: {
    firstName: string;
    lastName: string;
  };
}

export interface DoctorDashboard {
  stats: {
    todaysPatients: number;
    pendingConsultations: number;
    monthEarnings: number;
    rating: number;
    totalReviews: number;
    totalPatients: number;
  };
  todaySchedule: Array<{
    id: string;
    patient: string;
    time: string;
    type: string;
    status: string;
  }>;
  pendingConsultations: Array<{
    id: string;
    patient: string;
    specialization: string;
    status: string;
  }>;
  profile?: {
    firstName: string;
    lastName: string;
  };
}

export interface AdminDashboard {
  stats: {
    totalUsers: number;
    totalDoctors: number;
    totalPatients: number;
    pendingApprovals: number;
  };
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
  }>;
  recentConsultations: Array<{
    id: string;
    patient: string;
    doctor: string;
    status: string;
    createdAt: string;
  }>;
}

export async function fetchPatientDashboard(): Promise<PatientDashboard> {
  return dashboardApi.getPatientDashboard();
}

export async function fetchDoctorDashboard(): Promise<DoctorDashboard> {
  return dashboardApi.getDoctorDashboard();
}

export async function fetchAdminDashboard(): Promise<AdminDashboard> {
  return dashboardApi.getAdminDashboard();
}

export function fetchDoctorPatients() {
  return dashboardApi.getDoctorDashboard().then(data => data.patients || []);
}

export function fetchAdminUsers(role?: string) {
  return dashboardApi.getAdminDashboard().then(data => ({
    users: data.recentUsers.filter(u => !role || u.role === role)
  }));
}

export function fetchAdminDoctors(status?: string) {
  return dashboardApi.getAdminDashboard().then(data => ({
    doctors: data.recentUsers.filter(u => u.role === 'DOCTOR')
  }));
}

export async function verifyDoctor(id: string, isVerified: boolean) {
  // This would be implemented in the client API
  console.warn('verifyDoctor not implemented yet');
  return { success: true };
}

export async function setUserActive(id: string, isActive: boolean) {
  // This would be implemented in the client API  
  console.warn('setUserActive not implemented yet');
  return { success: true };
}
