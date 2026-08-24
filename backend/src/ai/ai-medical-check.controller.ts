import { Controller, Post, Body, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiMedicalCheckService } from './ai-medical-check.service';

@Controller('ai/medical-check')
@UseGuards(JwtAuthGuard)
export class AiMedicalCheckController {
  constructor(private readonly aiMedicalCheckService: AiMedicalCheckService) {}

  @Post()
  async checkMedical(
    @Body()
    body: {
      query: string;
      reportContext?: {
        diagnosis: string;
        findings: string;
        recommendations: string;
        prescriptions?: Array<{ medication: string; dose: string }>;
      };
    },
    @Request() req,
  ) {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      throw new BadRequestException('Only doctors can access AI medical assistant');
    }

    if (!body.query || body.query.trim().length === 0) {
      throw new BadRequestException('Query cannot be empty');
    }

    return this.aiMedicalCheckService.checkMedicalQuery(body.query, body.reportContext);
  }
}
