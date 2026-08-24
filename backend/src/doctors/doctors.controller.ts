import { Controller, Get, Header, Param, Query } from '@nestjs/common';
import { DoctorsService } from './doctors.service';

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=60, stale-while-revalidate=120')
  async findAll(@Query('specialization') specialization?: string) {
    const doctors = await this.doctorsService.findPublicDoctors(specialization);
    return { doctors };
  }

  @Get(':id')
  @Header('Cache-Control', 'public, max-age=30, stale-while-revalidate=60')
  async findOne(@Param('id') id: string) {
    const doctor = await this.doctorsService.findById(id);
    return { doctor };
  }
}
