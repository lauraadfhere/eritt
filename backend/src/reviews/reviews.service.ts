import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService, NotificationType } from '../notifications/notification.service';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/audit.service';

export interface CreateReviewDto {
  consultationRequestId: string;
  rating: number; // 1-5
  comment?: string;
  isAnonymous?: boolean;
}

export interface ReplyToReviewDto {
  reviewId: string;
  doctorReply: string;
}

@Injectable()
export class ReviewsService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private auditService: AuditService,
  ) {}

  /**
   * Submit a review for a consultation
   */
  async submitReview(
    dto: CreateReviewDto,
    patientUserId: string,
    ipAddress?: string,
  ) {
    // Validate rating
    if (!dto.rating || dto.rating < 1 || dto.rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    // Find the consultation request
    const consultation = await this.prisma.consultationRequest.findUnique({
      where: { id: dto.consultationRequestId },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });

    if (!consultation) {
      throw new NotFoundException('Consultation request not found');
    }

    // Verify that the requester is the patient
    if (consultation.patient.userId !== patientUserId) {
      throw new ForbiddenException('Can only review your own consultations');
    }

    // Verify consultation is completed or report is ready
    if (!['REPORT_READY', 'COMPLETED'].includes(consultation.status)) {
      throw new BadRequestException(
        'Can only review consultations after report is submitted',
      );
    }

    // Check if review already exists
    const existingReview = await this.prisma.consultationReview.findUnique({
      where: { consultationRequestId: dto.consultationRequestId },
    });

    if (existingReview) {
      throw new BadRequestException('Review already submitted for this consultation');
    }

    if (!consultation.doctorId) {
      throw new BadRequestException('Cannot review consultation without assigned doctor');
    }

    // Create the review
    const review = await this.prisma.consultationReview.create({
      data: {
        consultationRequestId: dto.consultationRequestId,
        patientId: consultation.patientId,
        doctorId: consultation.doctorId,
        rating: dto.rating,
        comment: dto.comment || null,
        isAnonymous: dto.isAnonymous || false,
      },
      include: {
        doctor: { include: { user: { include: { profile: true } } } },
        patient: { include: { user: { include: { profile: true } } } },
      },
    });

    // Update doctor's rating (aggregate all reviews for this doctor)
    await this.updateDoctorRating(consultation.doctorId);

    // Create notification for doctor
    const patientName = dto.isAnonymous
      ? 'Anonymous Patient'
      : `${review.patient.user.profile?.firstName || ''} ${review.patient.user.profile?.lastName || ''}`.trim() ||
        'Patient';

    if (!consultation.doctor) {
      throw new BadRequestException('Consultation does not have an assigned doctor');
    }

    await this.notificationService.createNotification({
      userId: consultation.doctor.userId,
      type: NotificationType.REVIEW_SUBMITTED,
      title: 'New Review Received',
      message: `${patientName} left a ${review.rating}-star review for your consultation`,
      metadata: {
        reviewId: review.id,
        consultationRequestId: dto.consultationRequestId,
        rating: review.rating,
      },
    });

    // Audit log
    await this.auditService.log({
      actorId: patientUserId,
      actorRole: 'PATIENT',
      action: AuditAction.REVIEW_SUBMITTED,
      resourceType: 'consultation_review',
      resourceId: review.id,
      consultationRequestId: dto.consultationRequestId,
      metadata: {
        rating: review.rating,
        isAnonymous: review.isAnonymous,
      },
      ipAddress,
    });

    return {
      success: true,
      message: 'Review submitted successfully',
      review: {
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        isAnonymous: review.isAnonymous,
        createdAt: review.createdAt,
      },
    };
  }

  /**
   * Get all reviews for a doctor
   */
  async getDoctorReviews(doctorId: string, limit = 20, offset = 0) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    const [reviews, total] = await Promise.all([
      this.prisma.consultationReview.findMany({
        where: { doctorId },
        include: {
          patient: {
            include: {
              user: { select: { profile: true } },
            },
          },
          consultationRequest: {
            select: {
              specialization: true,
              consultationType: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      this.prisma.consultationReview.count({ where: { doctorId } }),
    ]);

    const formattedReviews = reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      patientName: review.isAnonymous
        ? 'Anonymous'
        : `${review.patient.user.profile?.firstName || ''} ${review.patient.user.profile?.lastName || ''}`.trim() ||
          'Patient',
      specialization: review.consultationRequest.specialization,
      consultationType: review.consultationRequest.consultationType,
      doctorReply: review.doctorReply || null,
      doctorRepliedAt: review.doctorRepliedAt || null,
      createdAt: review.createdAt,
    }));

    return {
      reviews: formattedReviews,
      total,
      limit,
      offset,
    };
  }

  /**
   * Get a single review with details
   */
  async getReviewById(reviewId: string) {
    const review = await this.prisma.consultationReview.findUnique({
      where: { id: reviewId },
      include: {
        doctor: { include: { user: { select: { profile: true } } } },
        patient: { include: { user: { select: { profile: true } } } },
        consultationRequest: {
          select: {
            specialization: true,
            consultationType: true,
            reason: true,
            createdAt: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      patientName: review.isAnonymous
        ? 'Anonymous'
        : `${review.patient.user.profile?.firstName || ''} ${review.patient.user.profile?.lastName || ''}`.trim() ||
          'Patient',
      doctorName: `Dr. ${review.doctor.user.profile?.firstName} ${review.doctor.user.profile?.lastName}`.trim(),
      specialization: review.consultationRequest.specialization,
      consultationType: review.consultationRequest.consultationType,
      consultationReason: review.consultationRequest.reason,
      consultationDate: review.consultationRequest.createdAt,
      doctorReply: review.doctorReply || null,
      doctorRepliedAt: review.doctorRepliedAt || null,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
    };
  }

  /**
   * Doctor replies to a review
   */
  async replyToReview(
    dto: ReplyToReviewDto,
    doctorId: string,
    doctorUserId: string,
    ipAddress?: string,
  ) {
    if (!dto.doctorReply || dto.doctorReply.trim().length === 0) {
      throw new BadRequestException('Reply cannot be empty');
    }

    if (dto.doctorReply.length > 2000) {
      throw new BadRequestException('Reply cannot exceed 2000 characters');
    }

    const review = await this.prisma.consultationReview.findUnique({
      where: { id: dto.reviewId },
      include: {
        doctor: { include: { user: { include: { profile: true } } } },
        patient: { include: { user: { include: { profile: true } } } },
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Verify the doctor owns this review
    if (review.doctorId !== doctorId) {
      throw new ForbiddenException('Can only reply to reviews for your consultations');
    }

    // Update review with doctor's reply
    const updatedReview = await this.prisma.consultationReview.update({
      where: { id: dto.reviewId },
      data: {
        doctorReply: dto.doctorReply.trim(),
        doctorRepliedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Notify patient
    const patientName = `${review.patient.user.profile?.firstName || ''} ${review.patient.user.profile?.lastName || ''}`.trim() || 'Patient';
    const doctorName = `Dr. ${review.doctor.user.profile?.firstName || ''} ${review.doctor.user.profile?.lastName || ''}`.trim();

    await this.notificationService.createNotification({
      userId: review.patient.userId,
      type: NotificationType.REVIEW_REPLIED,
      title: `${doctorName} Replied to Your Review`,
      message: 'The doctor has responded to your feedback about the consultation',
      metadata: {
        reviewId: review.id,
        consultationRequestId: review.consultationRequestId,
      },
    });

    // Audit log
    await this.auditService.log({
      actorId: doctorUserId,
      actorRole: 'DOCTOR',
      action: AuditAction.REVIEW_REPLIED,
      resourceType: 'consultation_review',
      resourceId: review.id,
      metadata: {
        replyLength: updatedReview.doctorReply?.length || 0,
      },
      ipAddress,
    });

    return {
      success: true,
      message: 'Reply submitted successfully',
      review: {
        id: updatedReview.id,
        doctorReply: updatedReview.doctorReply,
        doctorRepliedAt: updatedReview.doctorRepliedAt,
      },
    };
  }

  /**
   * Get reviews for a patient (to see feedback they've left)
   */
  async getPatientReviews(patientId: string, limit = 20, offset = 0) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const [reviews, total] = await Promise.all([
      this.prisma.consultationReview.findMany({
        where: { patientId },
        include: {
          doctor: { include: { user: { select: { profile: true } } } },
          consultationRequest: {
            select: {
              specialization: true,
              consultationType: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      this.prisma.consultationReview.count({ where: { patientId } }),
    ]);

    const formattedReviews = reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      doctorName: `Dr. ${review.doctor.user.profile?.firstName || ''} ${review.doctor.user.profile?.lastName || ''}`.trim(),
      doctorId: review.doctorId,
      specialization: review.consultationRequest.specialization,
      consultationType: review.consultationRequest.consultationType,
      doctorReply: review.doctorReply || null,
      doctorRepliedAt: review.doctorRepliedAt || null,
      createdAt: review.createdAt,
    }));

    return {
      reviews: formattedReviews,
      total,
      limit,
      offset,
    };
  }

  /**
   * Update doctor's rating based on all their reviews
   */
  private async updateDoctorRating(doctorId: string) {
    const result = await this.prisma.consultationReview.aggregate({
      where: { doctorId },
      _avg: { rating: true },
      _count: true,
    });

    const averageRating = result._avg.rating || 0;
    const totalReviews = result._count || 0;

    await this.prisma.doctor.update({
      where: { id: doctorId },
      data: {
        rating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
        totalReviews,
      },
    });
  }

  /**
   * Get doctor rating statistics
   */
  async getDoctorRatingStats(doctorId: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
      select: { rating: true, totalReviews: true },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    // Get distribution of ratings
    const ratingDistribution = await this.prisma.consultationReview.groupBy({
      by: ['rating'],
      where: { doctorId },
      _count: true,
      orderBy: { rating: 'desc' },
    });

    const distribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    ratingDistribution.forEach((item) => {
      distribution[item.rating as keyof typeof distribution] = item._count;
    });

    return {
      averageRating: doctor.rating,
      totalReviews: doctor.totalReviews,
      ratingDistribution: distribution,
      percentages: {
        1: doctor.totalReviews > 0 ? (distribution[1] / doctor.totalReviews) * 100 : 0,
        2: doctor.totalReviews > 0 ? (distribution[2] / doctor.totalReviews) * 100 : 0,
        3: doctor.totalReviews > 0 ? (distribution[3] / doctor.totalReviews) * 100 : 0,
        4: doctor.totalReviews > 0 ? (distribution[4] / doctor.totalReviews) * 100 : 0,
        5: doctor.totalReviews > 0 ? (distribution[5] / doctor.totalReviews) * 100 : 0,
      },
    };
  }
}
