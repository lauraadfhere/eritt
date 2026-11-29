import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DoctorsService {
  constructor(private prisma: PrismaService) {}

  async findPublicDoctors(specialization?: string) {
    const doctors = await this.prisma.doctor.findMany({
      where: {
        isPublic: true,
        isVerified: true,
        ...(specialization && {
          specialization: {
            has: specialization,
          },
        }),
      },
      include: {
        user: {
          include: { profile: true },
        },
      },
      orderBy: { rating: 'desc' },
    });

    return doctors.map((doctor) => ({
      id: doctor.id,
      name: `${doctor.user.profile?.firstName || ''} ${doctor.user.profile?.lastName || ''}`.trim(),
      specialization: doctor.specialization,
      rating: doctor.rating,
      consultationFee: doctor.consultationFee,
      avatarUrl: doctor.user.profile?.avatarUrl,
      experienceYears: doctor.experienceYears,
      availableForOnline: doctor.availableForOnline,
      languages: doctor.languages,
      bio: doctor.bio,
    }));
  }

  async findById(id: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      include: {
        user: { include: { profile: true } },
      },
    });

    if (!doctor) return null;

    return {
      id: doctor.id,
      name: `${doctor.user.profile?.firstName || ''} ${doctor.user.profile?.lastName || ''}`.trim(),
      specialization: doctor.specialization,
      rating: doctor.rating,
      consultationFee: doctor.consultationFee,
      avatarUrl: doctor.user.profile?.avatarUrl,
      experienceYears: doctor.experienceYears,
      availableForOnline: doctor.availableForOnline,
      languages: doctor.languages,
      bio: doctor.bio,
    };
  }
}
