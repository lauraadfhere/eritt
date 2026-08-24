import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UserRole } from '@prisma/client';

interface GoogleUser {
  email: string;
  firstName: string;
  lastName: string;
  picture?: string;
  accessToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  /**
   * Register new user with email verification
   */
  async register(email: string, password: string, firstName: string, lastName: string, role: UserRole) {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new UnauthorizedException('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        isVerified: false,
        isActive: true,
        verificationToken,
        profile: {
          create: {
            firstName,
            lastName,
          },
        },
        ...(role === UserRole.PATIENT && {
          patient: {
            create: {},
          },
        }),
      },
      include: {
        profile: true,
      },
    });

    // Send verification email
    await this.sendVerificationEmail(email, `${firstName} ${lastName}`, verificationToken);

    // Generate JWT token (for immediate login, but user must verify email later)
    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName,
        lastName,
        isVerified: user.isVerified,
      },
      token,
      message: 'Registration successful! Please check your email to verify your account.',
    };
  }

  /**
   * Send verification email
   */
  async sendVerificationEmail(email: string, userName: string, token: string) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    const content = `
      <div class="greeting">Verify Your Email Address ✉️</div>
      <div class="message">
        <p>Hi <strong>${userName}</strong>,</p>
        <p>Thank you for registering with BILLIANT Healthcare! To complete your registration, please verify your email address by clicking the button below:</p>
        <div style="text-align: center;">
          <a href="${verificationUrl}" class="button">Verify Email Address</a>
        </div>
        <p style="margin-top: 30px; padding: 15px; background-color: #F0FDF4; border-radius: 8px; font-size: 14px;">
          ✅ <strong>Why verify?</strong> Email verification helps us keep your account secure and ensures you receive important updates about your health.
        </p>
        <p style="font-size: 12px; color: #999999; margin-top: 20px;">
          If the button doesn't work, copy and paste this URL into your browser:<br>
          <span style="color: #14B8A6;">${verificationUrl}</span>
        </p>
        <p style="font-size: 12px; color: #999999; margin-top: 20px;">
          This link expires in 24 hours. If you didn't create an account with BILLIANT, please ignore this email.
        </p>
      </div>
    `;

    await this.emailService.sendEmail({
      to: email,
      subject: 'Verify Your BILLIANT Account',
      template: 'custom',
      context: { content },
    });
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string) {
    const user = await this.prisma.user.findFirst({
      where: { verificationToken: token },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid or expired verification token');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    return { message: 'Email verified successfully! You can now access all features.' };
  }

  /**
   * Login user
   */
  async login(email: string, password: string) {
    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate JWT token
    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
        isVerified: user.isVerified,
      },
      token,
    };
  }

  /**
   * Google OAuth login/register
   */
  async googleLogin(googleUser: GoogleUser) {
    // Check if user exists
    let user = await this.prisma.user.findUnique({
      where: { email: googleUser.email },
      include: { profile: true },
    });

    if (!user) {
      // Register new user with Google
      user = await this.prisma.user.create({
        data: {
          email: googleUser.email,
          passwordHash: '', // No password for Google auth
          role: UserRole.PATIENT, // Default role
          isVerified: true, // Google email is verified
          isActive: true,
          profile: {
            create: {
              firstName: googleUser.firstName,
              lastName: googleUser.lastName,
              avatarUrl: googleUser.picture,
            },
          },
          patient: {
            create: {},
          },
        },
        include: { profile: true },
      });

      // Send welcome email
      await this.emailService.sendWelcomeEmail(
        user.email,
        `${googleUser.firstName} ${googleUser.lastName}`,
        'patient',
      );
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate JWT token
    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
        avatarUrl: user.profile?.avatarUrl,
        isVerified: user.isVerified,
      },
      token,
    };
  }

  /**
   * Update user profile (+ doctor professional fields when role is DOCTOR)
   */
  async updateProfile(
    userId: string,
    role: string,
    body: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      address?: string;
      city?: string;
      country?: string;
      postalCode?: string;
      dateOfBirth?: string;
      gender?: string;
      bio?: string;
      specialization?: string[];
      languages?: string[];
      consultationFee?: number;
      experienceYears?: number;
      availableForOnline?: boolean;
      licenseNumber?: string;
      bloodType?: string;
      allergies?: string[];
      emergencyContact?: string;
      insuranceInfo?: Record<string, unknown> | null;
    },
  ) {
    const profileData: Record<string, unknown> = {};
    if (body.firstName !== undefined) profileData.firstName = body.firstName;
    if (body.lastName !== undefined) profileData.lastName = body.lastName;
    if (body.phone !== undefined) profileData.phoneNumber = body.phone;
    if (body.address !== undefined) profileData.address = body.address;
    if (body.city !== undefined) profileData.city = body.city;
    if (body.country !== undefined) profileData.country = body.country;
    if (body.postalCode !== undefined) profileData.postalCode = body.postalCode;
    if (body.dateOfBirth !== undefined) {
      profileData.dateOfBirth = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
    }
    if (body.gender !== undefined) profileData.gender = body.gender || null;

    await this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        firstName: (body.firstName as string) || 'User',
        lastName: (body.lastName as string) || '',
        phoneNumber: body.phone || null,
        address: body.address || null,
        city: body.city || null,
        country: body.country || null,
        postalCode: body.postalCode || null,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
      },
      update: profileData,
    });

    if (role === 'DOCTOR') {
      const doctorData: Record<string, unknown> = {};
      if (body.bio !== undefined) doctorData.bio = body.bio;
      if (body.specialization !== undefined) doctorData.specialization = body.specialization;
      if (body.languages !== undefined) doctorData.languages = body.languages;
      if (body.consultationFee !== undefined) doctorData.consultationFee = Number(body.consultationFee);
      if (body.experienceYears !== undefined) doctorData.experienceYears = Number(body.experienceYears);
      if (body.availableForOnline !== undefined) doctorData.availableForOnline = !!body.availableForOnline;
      if (body.licenseNumber !== undefined) doctorData.licenseNumber = body.licenseNumber;

      if (Object.keys(doctorData).length > 0) {
        await this.prisma.doctor.updateMany({
          where: { userId },
          data: doctorData,
        });
      }
    }

    if (role === 'PATIENT') {
      const patientData: Record<string, unknown> = {};
      if (body.bloodType !== undefined) patientData.bloodType = body.bloodType || null;
      if (body.allergies !== undefined) patientData.allergies = body.allergies;
      if (body.emergencyContact !== undefined) patientData.emergencyContact = body.emergencyContact || null;
      if (body.insuranceInfo !== undefined) patientData.insuranceInfo = body.insuranceInfo;

      if (Object.keys(patientData).length > 0) {
        await this.prisma.patient.updateMany({
          where: { userId },
          data: patientData,
        });
      }
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true, doctor: true, patient: true },
    });

    return {
      success: true,
      user: {
        id: user!.id,
        email: user!.email,
        role: user!.role,
        isVerified: user!.isVerified,
        firstName: user!.profile?.firstName || '',
        lastName: user!.profile?.lastName || '',
        phone: user!.profile?.phoneNumber || '',
        address: user!.profile?.address || '',
        city: user!.profile?.city || '',
        country: user!.profile?.country || '',
        postalCode: user!.profile?.postalCode || '',
        dateOfBirth: user!.profile?.dateOfBirth || null,
        avatarUrl: user!.profile?.avatarUrl || null,
        doctorId: user!.doctor?.id,
        patientId: user!.patient?.id,
        specialization: user!.doctor?.specialization || [],
        bio: user!.doctor?.bio || null,
        consultationFee: user!.doctor?.consultationFee ?? null,
        experienceYears: user!.doctor?.experienceYears ?? null,
        languages: user!.doctor?.languages || [],
        availableForOnline: user!.doctor?.availableForOnline ?? null,
        licenseNumber: user!.doctor?.licenseNumber || null,
        bloodType: user!.patient?.bloodType || null,
        allergies: user!.patient?.allergies || [],
        emergencyContact: user!.patient?.emergencyContact || null,
        insuranceInfo: user!.patient?.insuranceInfo || null,
      },
    };
  }

  /**
   * Generate JWT token
   */
  private generateToken(user: any): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }

  /**
   * Verify JWT token
   */
  async verifyToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
