import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async listUsers(role?: string) {
    const users = await this.prisma.user.findMany({
      where: role ? { role: role as any } : undefined,
      include: { profile: true, doctor: true, patient: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return {
      users: users.map((u) => ({
        id: u.id,
        email: u.email,
        role: u.role,
        isVerified: u.isVerified,
        isActive: u.isActive,
        firstName: u.profile?.firstName || '',
        lastName: u.profile?.lastName || '',
        createdAt: u.createdAt.toISOString(),
        doctorId: u.doctor?.id,
        patientId: u.patient?.id,
      })),
    };
  }

  async listDoctors(status?: 'all' | 'verified' | 'pending') {
    const where =
      status === 'verified'
        ? { isVerified: true }
        : status === 'pending'
          ? { isVerified: false }
          : undefined;

    const doctors = await this.prisma.doctor.findMany({
      where,
      include: {
        user: { include: { profile: true } },
        _count: { select: { consultationRequests: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      doctors: doctors.map((d) => ({
        id: d.id,
        name: `Dr. ${d.user.profile?.firstName || ''} ${d.user.profile?.lastName || ''}`.trim(),
        email: d.user.email,
        specialty: d.specialization?.[0] || 'General',
        specialization: d.specialization,
        verified: d.isVerified,
        status: d.isVerified ? (d.user.isActive ? 'active' : 'inactive') : 'pending',
        consultations: d._count.consultationRequests,
        rating: d.rating,
        joinedDate: d.createdAt.toISOString(),
        phone: d.user.profile?.phoneNumber || '',
      })),
    };
  }

  async setDoctorVerified(doctorId: string, isVerified: boolean) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    const updated = await this.prisma.doctor.update({
      where: { id: doctorId },
      data: { isVerified, isPublic: isVerified ? true : doctor.isPublic },
      include: { user: { include: { profile: true } } },
    });

    return {
      id: updated.id,
      verified: updated.isVerified,
      name: `Dr. ${updated.user.profile?.firstName || ''} ${updated.user.profile?.lastName || ''}`.trim(),
    };
  }

  async setUserActive(userId: string, isActive: boolean) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      include: { profile: true },
    });

    return {
      id: updated.id,
      isActive: updated.isActive,
      email: updated.email,
    };
  }
}
