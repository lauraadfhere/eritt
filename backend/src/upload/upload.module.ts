import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { R2Service } from '../common/services/r2.service';

@Module({
  controllers: [UploadController],
  providers: [R2Service],
})
export class UploadModule {}
