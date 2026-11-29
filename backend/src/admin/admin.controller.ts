import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  private assertAdmin(req: any) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Admin access only');
    }
  }

  @Get('users')
  async users(@Request() req, @Query('role') role?: string) {
    this.assertAdmin(req);
    return this.adminService.listUsers(role);
  }

  @Get('doctors')
  async doctors(
    @Request() req,
    @Query('status') status?: 'all' | 'verified' | 'pending',
  ) {
    this.assertAdmin(req);
    return this.adminService.listDoctors(status || 'all');
  }

  @Patch('doctors/:id/verify')
  async verifyDoctor(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { isVerified: boolean },
  ) {
    this.assertAdmin(req);
    return this.adminService.setDoctorVerified(id, !!body.isVerified);
  }

  @Patch('users/:id/active')
  async setActive(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    this.assertAdmin(req);
    return this.adminService.setUserActive(id, !!body.isActive);
  }
}
