import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';

interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  context: Record<string, any>;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private frontendUrl: string;

  constructor(private configService: ConfigService) {
    this.frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    // Configure email transporter (using Gmail as example)
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('EMAIL_HOST') || 'smtp.gmail.com',
      port: this.configService.get<number>('EMAIL_PORT') || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASSWORD'),
      },
    });
  }

  /**
   * Send email using template
   */
  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      // Load base template
      const baseTemplatePath = path.join(__dirname, 'templates', 'base.template.html');
      const baseTemplate = fs.readFileSync(baseTemplatePath, 'utf-8');

      // Load content template
      const contentTemplatePath = path.join(__dirname, 'templates', `${options.template}.html`);
      const contentTemplate = fs.readFileSync(contentTemplatePath, 'utf-8');

      // Compile templates
      const compiledContent = Handlebars.compile(contentTemplate)(options.context);
      const compiledBase = Handlebars.compile(baseTemplate)({
        subject: options.subject,
        content: compiledContent,
        frontendUrl: this.frontendUrl,
        ...options.context,
      });

      // Send email
      await this.transporter.sendMail({
        from: `"BILLIANT Health" <${this.configService.get<string>('EMAIL_FROM') || 'noreply@billiant.health'}>`,
        to: options.to,
        subject: options.subject,
        html: compiledBase,
      });

      console.log(`✅ Email sent to ${options.to}: ${options.subject}`);
    } catch (error) {
      console.error('❌ Email sending failed:', error);
      throw error;
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, userName: string, userRole: 'patient' | 'doctor'): Promise<void> {
    const dashboardUrl = `${this.frontendUrl}/${userRole}/dashboard`;

    await this.sendEmail({
      to: email,
      subject: 'Welcome to BILLIANT Healthcare! 🎉',
      template: 'welcome',
      context: {
        userName,
        dashboardUrl,
      },
    });
  }

  /**
   * Send appointment confirmation email
   */
  async sendAppointmentConfirmation(
    email: string,
    patientName: string,
    appointmentDetails: {
      doctorName: string;
      specialty: string;
      appointmentDate: string;
      appointmentTime: string;
      consultationType: string;
      duration: number;
      appointmentId: string;
    },
  ): Promise<void> {
    const appointmentUrl = `${this.frontendUrl}/patient/appointments/${appointmentDetails.appointmentId}`;
    const rescheduleUrl = `${appointmentUrl}/reschedule`;

    await this.sendEmail({
      to: email,
      subject: `Appointment Confirmed with Dr. ${appointmentDetails.doctorName}`,
      template: 'appointment-confirmation',
      context: {
        patientName,
        ...appointmentDetails,
        appointmentUrl,
        rescheduleUrl,
      },
    });
  }

  /**
   * Send appointment reminder email
   */
  async sendAppointmentReminder(
    email: string,
    patientName: string,
    appointmentDetails: {
      doctorName: string;
      specialty: string;
      appointmentDate: string;
      appointmentTime: string;
      consultationType: 'VIDEO' | 'IN_PERSON' | 'VOICE' | 'CHAT';
      appointmentId: string;
      meetingLink?: string;
      clinicAddress?: string;
    },
  ): Promise<void> {
    const rescheduleUrl = `${this.frontendUrl}/patient/appointments/${appointmentDetails.appointmentId}/reschedule`;
    const isVideoConsultation = appointmentDetails.consultationType === 'VIDEO';
    const isInPerson = appointmentDetails.consultationType === 'IN_PERSON';

    await this.sendEmail({
      to: email,
      subject: `Reminder: Appointment Tomorrow with Dr. ${appointmentDetails.doctorName}`,
      template: 'appointment-reminder',
      context: {
        patientName,
        ...appointmentDetails,
        rescheduleUrl,
        isVideoConsultation,
        isInPerson,
      },
    });
  }

  /**
   * Send prescription ready notification
   */
  async sendPrescriptionReady(
    email: string,
    patientName: string,
    prescriptionDetails: {
      doctorName: string;
      issueDate: string;
      expiryDate: string;
      prescriptionId: string;
    },
  ): Promise<void> {
    const prescriptionUrl = `${this.frontendUrl}/patient/prescriptions/${prescriptionDetails.prescriptionId}`;

    await this.sendEmail({
      to: email,
      subject: 'Your Prescription is Ready',
      template: 'prescription-ready',
      context: {
        patientName,
        ...prescriptionDetails,
        prescriptionUrl,
      },
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordReset(email: string, userName: string, resetToken: string): Promise<void> {
    const resetUrl = `${this.frontendUrl}/reset-password?token=${resetToken}`;

    const content = `
      <div class="greeting">Reset Your Password 🔐</div>
      <div class="message">
        <p>Hi <strong>${userName}</strong>,</p>
        <p>We received a request to reset your password. Click the button below to create a new password:</p>
        <div style="text-align: center;">
          <a href="${resetUrl}" class="button">Reset Password</a>
        </div>
        <p style="margin-top: 30px; padding: 15px; background-color: #FFF7ED; border-radius: 8px; font-size: 14px;">
          ⚠️ <strong>Security Notice:</strong> This link expires in 1 hour. If you didn't request this reset, please ignore this email.
        </p>
        <p style="font-size: 12px; color: #999999; margin-top: 20px;">
          If the button doesn't work, copy and paste this URL into your browser:<br>
          <span style="color: #14B8A6;">${resetUrl}</span>
        </p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Reset Your BILLIANT Password',
      template: 'custom',
      context: { content },
    });
  }
}
