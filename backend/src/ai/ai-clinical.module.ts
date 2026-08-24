import { Module } from '@nestjs/common';
import { AiClinicalService } from './ai-clinical.service';
import { AiMedicalCheckService } from './ai-medical-check.service';
import { AiMedicalCheckController } from './ai-medical-check.controller';

@Module({
  providers: [AiClinicalService, AiMedicalCheckService],
  controllers: [AiMedicalCheckController],
  exports: [AiClinicalService, AiMedicalCheckService],
})
export class AiClinicalModule {}
