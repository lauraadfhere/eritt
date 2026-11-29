import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { R2Service } from '../common/services/r2.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private r2Service: R2Service) {}

  /**
   * Upload single file (authenticated users only)
   */
  @Post('single')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/jpg',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException('Invalid file type. Allowed: PDF, JPEG, PNG, DOCX'), false);
      }
    },
  }))
  async uploadSingle(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const result = await this.r2Service.uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype,
      'document',
      req.user.userId, // Use authenticated user ID
    );

    return {
      success: true,
      url: result.url,
      key: result.key,
    };
  }

  /**
   * Upload multiple files (authenticated users only)
   */
  @Post('multiple')
  @UseInterceptors(FilesInterceptor('files', 10, {
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
    fileFilter: (req, file, cb) => {
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/jpg',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException('Invalid file type'), false);
      }
    },
  }))
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[], @Request() req) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    const uploadPromises = files.map((file) =>
      this.r2Service.uploadFile(
        file.buffer,
        file.originalname,
        file.mimetype,
        'document',
        req.user.userId, // Use authenticated user ID
      )
    );

    const results = await Promise.all(uploadPromises);

    return {
      success: true,
      files: results.map((result) => ({
        url: result.url,
        key: result.key,
      })),
    };
  }
}
