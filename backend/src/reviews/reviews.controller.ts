import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { ReviewsService, CreateReviewDto, ReplyToReviewDto } from './reviews.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('reviews')
@UseGuards(JwtAuthGuard)
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  /**
   * Submit a review for a consultation (patient only)
   * POST /reviews
   */
  @Post()
  async submitReview(
    @Body() body: { consultationRequestId: string; rating: number; comment?: string; isAnonymous?: boolean },
    @Request() req,
  ) {
    if (req.user.role !== 'PATIENT') {
      throw new BadRequestException('Only patients can submit reviews');
    }

    return this.reviewsService.submitReview(
      {
        consultationRequestId: body.consultationRequestId,
        rating: body.rating,
        comment: body.comment,
        isAnonymous: body.isAnonymous || false,
      },
      req.user.userId,
      req.ip,
    );
  }

  /**
   * Get all reviews for a doctor
   * GET /reviews/doctor/:doctorId
   */
  @Get('doctor/:doctorId')
  async getDoctorReviews(
    @Param('doctorId') doctorId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.reviewsService.getDoctorReviews(
      doctorId,
      limit ? Math.min(parseInt(limit), 100) : 20,
      offset ? parseInt(offset) : 0,
    );
  }

  /**
   * Get rating statistics for a doctor
   * GET /reviews/doctor/:doctorId/stats
   */
  @Get('doctor/:doctorId/stats')
  async getDoctorRatingStats(@Param('doctorId') doctorId: string) {
    return this.reviewsService.getDoctorRatingStats(doctorId);
  }

  /**
   * Get all reviews submitted by a patient
   * GET /reviews/patient
   */
  @Get('patient')
  async getPatientReviews(
    @Request() req,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    if (req.user.role !== 'PATIENT') {
      throw new BadRequestException('Only patients can access their reviews');
    }

    const patient = await (async () => {
      // Get patient ID from user
      const prisma = (this.reviewsService as any).prisma;
      const p = await prisma.patient.findUnique({
        where: { userId: req.user.userId },
      });
      return p;
    })();

    if (!patient) {
      throw new BadRequestException('Patient profile not found');
    }

    return this.reviewsService.getPatientReviews(
      patient.id,
      limit ? Math.min(parseInt(limit), 100) : 20,
      offset ? parseInt(offset) : 0,
    );
  }

  /**
   * Get a single review by ID
   * GET /reviews/:reviewId
   */
  @Get(':reviewId')
  async getReview(@Param('reviewId') reviewId: string) {
    return this.reviewsService.getReviewById(reviewId);
  }

  /**
   * Doctor replies to a review
   * PATCH /reviews/:reviewId/reply
   */
  @Patch(':reviewId/reply')
  async replyToReview(
    @Param('reviewId') reviewId: string,
    @Body() body: { doctorReply: string },
    @Request() req,
  ) {
    if (req.user.role !== 'DOCTOR') {
      throw new BadRequestException('Only doctors can reply to reviews');
    }

    return this.reviewsService.replyToReview(
      {
        reviewId,
        doctorReply: body.doctorReply,
      },
      req.user.doctorId,
      req.user.userId,
      req.ip,
    );
  }
}
