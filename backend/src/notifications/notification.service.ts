import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';

export enum NotificationType {
  APPOINTMENT_CONFIRMED = 'APPOINTMENT_CONFIRMED',
  APPOINTMENT_REMINDER = 'APPOINTMENT_REMINDER',
  APPOINTMENT_CANCELLED = 'APPOINTMENT_CANCELLED',
  PRESCRIPTION_READY = 'PRESCRIPTION_READY',
  LAB_RESULTS_AVAILABLE = 'LAB_RESULTS_AVAILABLE',
  MESSAGE_RECEIVED = 'MESSAGE_RECEIVED',
  CONSULTATION_STARTED = 'CONSULTATION_STARTED',
  CONSULTATION_REQUEST = 'CONSULTATION_REQUEST',
  MANUAL_REVIEW_REQUEST = 'MANUAL_REVIEW_REQUEST',
  CONSULTATION_REJECTED = 'CONSULTATION_REJECTED',
  CONSULTATION_ACCEPTED = 'CONSULTATION_ACCEPTED',
  DOCUMENTS_SUBMITTED = 'DOCUMENTS_SUBMITTED',
  PAYMENT_REQUIRED = 'PAYMENT_REQUIRED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  PRICE_QUOTED = 'PRICE_QUOTED',
  REPORT_READY = 'REPORT_READY',
  REVIEW_SUBMITTED = 'REVIEW_SUBMITTED',
  REVIEW_REPLIED = 'REVIEW_REPLIED',
}

interface CreateNotificationDto {
  userId: string;
  type: NotificationType | string;
  title: string;
  message: string;
  metadata?: Record<string, any>;
  sendEmail?: boolean;
}

@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async createNotification(dto: CreateNotificationDto) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: dto.userId,
        type: dto.type,
        title: dto.title,
        message: dto.message,
        metadata: dto.metadata || {},
      },
    });

    if (dto.sendEmail) {
      const user = await this.prisma.user.findUnique({
        where: { id: dto.userId },
        include: { profile: true },
      });
      if (user?.email) {
        await this.sendNotificationEmail(user.email, dto);
      }
    }

    return notification;
  }

  /** Bulk insert — faster than looping createNotification */
  async createMany(items: CreateNotificationDto[]) {
    if (!items.length) return { count: 0 };
    return this.prisma.notification.createMany({
      data: items.map((dto) => ({
        userId: dto.userId,
        type: dto.type,
        title: dto.title,
        message: dto.message,
        metadata: dto.metadata || {},
      })),
    });
  }

  private async sendNotificationEmail(email: string, dto: CreateNotificationDto) {
    try {
      switch (dto.type) {
        case NotificationType.APPOINTMENT_CONFIRMED:
          if (dto.metadata?.appointmentDetails) {
            await this.emailService.sendAppointmentConfirmation(
              email,
              dto.metadata.patientName,
              dto.metadata.appointmentDetails,
            );
          }
          break;
        case NotificationType.APPOINTMENT_REMINDER:
          if (dto.metadata?.appointmentDetails) {
            await this.emailService.sendAppointmentReminder(
              email,
              dto.metadata.patientName,
              dto.metadata.appointmentDetails,
            );
          }
          break;
        case NotificationType.PRESCRIPTION_READY:
          if (dto.metadata?.prescriptionDetails) {
            await this.emailService.sendPrescriptionReady(
              email,
              dto.metadata.patientName,
              dto.metadata.prescriptionDetails,
            );
          }
          break;
        case NotificationType.REVIEW_SUBMITTED:
        case NotificationType.REVIEW_REPLIED:
          // Review notifications are transactional and important
          // No special email handling needed — title and message are sufficient
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Failed to send notification email:', error);
    }
  }

  async getUserNotifications(userId: string, limit = 20) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async markAsRead(notificationId: string) {
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAsReadForUser(notificationId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async deleteNotification(notificationId: string) {
    return this.prisma.notification.delete({ where: { id: notificationId } });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }
}
