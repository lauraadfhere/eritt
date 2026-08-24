import { consultationApi } from './client';

export interface ConsultationRequest {
  id: string;
  patientId: string;
  doctorId?: string;
  requestType: 'DOCTOR_SELECT' | 'MANUAL_REVIEW';
  specialization: string;
  consultationType: 'VIDEO' | 'VOICE' | 'CHAT';
  preferredDate?: string;
  reason: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'AWAITING_PAYMENT' | 'PAID' | 'IN_REVIEW' | 'REPORT_READY' | 'COMPLETED' | 'CANCELLED';
  consentAccepted: boolean;
  privacyPolicyAccepted: boolean;
  fileSharingConsent: boolean;
  doctorResponse?: string;
  meetingUrl?: string;
  quotedPrice?: number;
  createdAt: string;
  updatedAt: string;
  patient?: {
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  doctor?: {
    profile: {
      firstName: string;
      lastName: string;
    };
    specialization: string[];
  };
}

export interface CreateConsultationData {
  requestType: 'DOCTOR_SELECT' | 'MANUAL_REVIEW';
  doctorId?: string;
  specialization: string;
  consultationType: 'VIDEO' | 'VOICE' | 'CHAT';
  preferredDate?: string;
  reason: string;
  consentAccepted: boolean;
  privacyPolicyAccepted: boolean;
  fileSharingConsent: boolean;
}

export async function createConsultationRequest(
  data: CreateConsultationData
): Promise<{ consultationRequestId: string }> {
  return consultationApi.createRequest(data);
}

export async function getConsultationRequests(
  role: 'patient' | 'doctor'
): Promise<ConsultationRequest[]> {
  return consultationApi.getRequests(role);
}

export async function getConsultationRequest(id: string): Promise<ConsultationRequest> {
  return consultationApi.getRequest(id);
}

export async function updateConsultationRequest(
  id: string,
  data: Partial<ConsultationRequest>
): Promise<ConsultationRequest> {
  return consultationApi.updateRequest(id, data);
}

export async function acceptConsultationRequest(
  id: string,
  quotedPrice?: number
): Promise<ConsultationRequest> {
  return consultationApi.acceptRequest(id, quotedPrice);
}

export async function rejectConsultationRequest(
  id: string,
  reason: string
): Promise<ConsultationRequest> {
  return consultationApi.rejectRequest(id, reason);
}