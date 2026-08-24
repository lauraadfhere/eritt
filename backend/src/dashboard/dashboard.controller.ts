import { Controller, Get, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('patient')
  async patient(@Request() req) {
    if (req.user.role !== 'PATIENT' && req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Patient access only');
    }
    return this.dashboardService.getPatientDashboard(req.user.userId);
  }

  @Get('doctor')
  async doctor(@Request() req) {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Doctor access only');
    }
    return this.dashboardService.getDoctorDashboard(req.user.userId, req.user.doctorId);
  }

  @Get('admin')
  async admin(@Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Admin access only');
    }
    return this.dashboardService.getAdminDashboard();
  }

  @Get('doctor/patients')
  async doctorPatients(@Request() req) {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Doctor access only');
    }
    return this.dashboardService.getDoctorPatients(req.user.doctorId);
  }
}
