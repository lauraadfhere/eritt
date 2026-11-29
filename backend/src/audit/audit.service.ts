import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export enum AuditAction {
  CASE_CREATED = 'CASE_CREATED',
  CASE_ACCEPTED = 'CASE_ACCEPTED',
  CASE_REJECTED = 'CASE_REJECTED',
  DOCUMENTS_UPLOADED = 'DOCUMENTS_UPLOADED',
  DOCUMENTS_SUBMITTED = 'DOCUMENTS_SUBMITTED',
  FILE_DOWNLOADED = 'FILE_DOWNLOADED',
  PRICE_QUOTED = 'PRICE_QUOTED',
  PAYMENT_PROCESSED = 'PAYMENT_PROCESSED',
  REPORT_SUBMITTED = 'REPORT_SUBMITTED',
  REPORT_VIEWED = 'REPORT_VIEWED',
  AI_PRESCREEN_RUN = 'AI_PRESCREEN_RUN',
  USER_DEACTIVATED = 'USER_DEACTIVATED',
  DOCTOR_VERIFIED = 'DOCTOR_VERIFIED',
  REVIEW_SUBMITTED = 'REVIEW_SUBMITTED',
  REVIEW_REPLIED = 'REVIEW_REPLIED',
}

export interface LogAuditDto {
  actorId: string;
  actorRole: string;
  action: AuditAction | string;
  resourceType: 'consultation_request' | 'consultation_review' | 'user' | 'file' | 'payment';
  resourceId: string;
  consultationRequestId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(dto: LogAuditDto): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId: dto.actorId,
          actorRole: dto.actorRole,
          action: dto.action,
          resourceType: dto.resourceType,
          resourceId: dto.resourceId,
          consultationRequestId: dto.consultationRequestId ?? null,
          metadata: (dto.metadata ?? {}) as any,
          ipAddress: dto.ipAddress ?? null,
        },
      });
    } catch {
      // Audit failures must never break the main request flow
    }
  }

  async getLogsForCase(consultationRequestId: string) {
    return this.prisma.auditLog.findMany({
      where: { consultationRequestId },
      include: { actor: { include: { profile: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }
}
