import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecordsService {
  constructor(private prisma: PrismaService) {}

  // ── Medical Records ──────────────────────────────────────────────────────

  async getMedicalRecords(userId: string, role: string, patientId?: string) {
    if (role === 'PATIENT') {
      const patient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!patient) return [];
      return this.prisma.medicalRecord.findMany({
        where: { patientId: patient.id },
        orderBy: { createdAt: 'desc' },
      });
    }
    if (role === 'DOCTOR' && patientId) {
      // Doctors can only see records for patients they have active consultations with
      const hasAccess = await this.prisma.consultationRequest.findFirst({
        where: { doctorId: patientId, patient: { userId } },
      });
      if (!hasAccess) return [];
      return this.prisma.medicalRecord.findMany({
        where: { patientId },
        orderBy: { createdAt: 'desc' },
      });
    }
    if (role === 'ADMIN' || role === 'HOSPITAL_ADMIN') {
      return this.prisma.medicalRecord.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
    }
    return [];
  }

  async createMedicalRecord(data: {
    patientId: string;
    diagnosis: string;
    symptoms?: string[];
    treatment: string;
    notes?: string;
    attachments?: string[];
  }) {
    return this.prisma.medicalRecord.create({
      data: {
        patientId: data.patientId,
        diagnosis: data.diagnosis,
        symptoms: data.symptoms ?? [],
        treatment: data.treatment,
        notes: data.notes ?? null,
        attachments: data.attachments ?? [],
      },
    });
  }

  async updateMedicalRecord(id: string, data: Partial<{
    diagnosis: string;
    symptoms: string[];
    treatment: string;
    notes: string;
    attachments: string[];
  }>) {
    const record = await this.prisma.medicalRecord.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Medical record not found');
    return this.prisma.medicalRecord.update({ where: { id }, data });
  }

  async deleteMedicalRecord(id: string) {
    await this.prisma.medicalRecord.delete({ where: { id } });
    return { success: true };
  }

  // ── Prescriptions ────────────────────────────────────────────────────────

  async getPrescriptions(userId: string, role: string, patientId?: string) {
    if (role === 'PATIENT') {
      const patient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!patient) return [];
      return this.prisma.prescription.findMany({
        where: { patientId: patient.id },
        include: { doctor: { include: { user: { include: { profile: true } } } } },
        orderBy: { createdAt: 'desc' },
      });
    }
    if (role === 'DOCTOR') {
      return this.prisma.prescription.findMany({
        where: { doctor: { userId } },
        include: { patient: { include: { user: { include: { profile: true } } } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });
    }
    return [];
  }

  async createPrescription(data: {
    patientId: string;
    doctorId: string;
    medications: unknown;
    instructions: string;
    validUntil: string;
  }) {
    return this.prisma.prescription.create({
      data: {
        patientId: data.patientId,
        doctorId: data.doctorId,
        medications: data.medications as any,
        instructions: data.instructions,
        validUntil: new Date(data.validUntil),
      },
    });
  }

  // ── Lab Results ──────────────────────────────────────────────────────────

  async getLabResults(userId: string, role: string, _patientId?: string) {
    if (role === 'PATIENT') {
      const patient = await this.prisma.patient.findUnique({ where: { userId } });
      if (!patient) return [];
      return this.prisma.labResult.findMany({
        where: { patientId: patient.id },
        orderBy: { performedAt: 'desc' },
      });
    }
    return [];
  }

  async createLabResult(data: {
    patientId: string;
    testName: string;
    testType: string;
    results: unknown;
    labName: string;
    performedAt: string;
    attachments?: string[];
  }) {
    return this.prisma.labResult.create({
      data: {
        patientId: data.patientId,
        testName: data.testName,
        testType: data.testType,
        results: data.results as any,
        labName: data.labName,
        performedAt: new Date(data.performedAt),
        attachments: data.attachments ?? [],
      },
    });
  }
}
