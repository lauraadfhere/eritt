import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotificationService } from './notification.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async list(@Request() req, @Query('limit') limit?: string) {
    const take = Math.min(Number(limit) || 20, 50);
    const [items, unreadCount] = await Promise.all([
      this.notificationService.getUserNotifications(req.user.userId, take),
      this.notificationService.getUnreadCount(req.user.userId),
    ]);

    return {
      notifications: items.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        metadata: n.metadata,
        isRead: n.isRead,
        createdAt: n.createdAt,
        href: this.hrefFromNotification(n.type, n.metadata as Record<string, any> | null, req.user.role),
      })),
      unreadCount,
    };
  }

  @Get('unread-count')
  async unreadCount(@Request() req) {
    const unreadCount = await this.notificationService.getUnreadCount(req.user.userId);
    return { unreadCount };
  }

  @Patch('read-all')
  async markAll(@Request() req) {
    await this.notificationService.markAllAsRead(req.user.userId);
    return { success: true };
  }

  @Patch(':id/read')
  async markRead(@Request() req, @Param('id') id: string) {
    await this.notificationService.markAsReadForUser(id, req.user.userId);
    return { success: true };
  }

  private hrefFromNotification(
    type: string,
    metadata: Record<string, any> | null,
    role: string,
  ) {
    const consultationId = metadata?.consultationRequestId;
    if (consultationId) {
      if (role === 'DOCTOR') return '/doctor/consultations';
      if (role === 'PATIENT') return `/patient/consultations/${consultationId}`;
    }
    if (role === 'DOCTOR') return '/doctor/dashboard';
    if (role === 'ADMIN') return '/admin/dashboard';
    return '/patient/dashboard';
  }
}
