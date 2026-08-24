import {
  Controller, Get, Post, Patch, Delete, Param, Body, Request, UseGuards, BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RecordsService } from './records.service';

@Controller('records')
@UseGuards(JwtAuthGuard)
export class RecordsController {
  constructor(private readonly recordsService: RecordsService) {}

  // ── Medical Records ──────────────────────────────────────────────────────

  @Get('medical')
  getMedicalRecords(@Request() req) {
    return this.recordsService.getMedicalRecords(req.user.userId, req.user.role, req.user.patientId);
  }

  @Post('medical')
  createMedicalRecord(@Body() body: any, @Request() req) {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      throw new BadRequestException('Only doctors can create medical records');
    }
    return this.recordsService.createMedicalRecord(body);
  }

  @Patch('medical/:id')
  updateMedicalRecord(@Param('id') id: string, @Body() body: any, @Request() req) {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      throw new BadRequestException('Only doctors can update medical records');
    }
    return this.recordsService.updateMedicalRecord(id, body);
  }

  @Delete('medical/:id')
  deleteMedicalRecord(@Param('id') id: string, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new BadRequestException('Only admins can delete medical records');
    }
    return this.recordsService.deleteMedicalRecord(id);
  }

  // ── Prescriptions ────────────────────────────────────────────────────────

  @Get('prescriptions')
  getPrescriptions(@Request() req) {
    return this.recordsService.getPrescriptions(req.user.userId, req.user.role, req.user.patientId);
  }

  @Post('prescriptions')
  createPrescription(@Body() body: any, @Request() req) {
    if (req.user.role !== 'DOCTOR') {
      throw new BadRequestException('Only doctors can create prescriptions');
    }
    return this.recordsService.createPrescription({ ...body, doctorId: req.user.doctorId });
  }

  // ── Lab Results ──────────────────────────────────────────────────────────

  @Get('lab-results')
  getLabResults(@Request() req) {
    return this.recordsService.getLabResults(req.user.userId, req.user.role, req.user.patientId);
  }

  @Post('lab-results')
  createLabResult(@Body() body: any, @Request() req) {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'LAB_TECHNICIAN' && req.user.role !== 'ADMIN') {
      throw new BadRequestException('Not authorized to upload lab results');
    }
    return this.recordsService.createLabResult(body);
  }
}
