import { Injectable, Logger, NotFoundException } from '@nestjs/common';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import {
  Notification,
  NotificationDocument,
  NotificationSchema,
} from './schemas/notification.schema';

@Injectable()
export class NotificationsService extends TenantModelService<NotificationDocument> {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(tenants: TenantService) {
    super(tenants, Notification.name, NotificationSchema);
  }

  create(
    tenantId: string,
    dto: CreateNotificationDto,
  ): Promise<NotificationDocument> {
    return this.model(tenantId).create(dto);
  }

  /**
   * Version "best-effort" utilisee par les autres modules : une erreur d'envoi
   * de notification ne doit jamais faire echouer l'operation metier principale.
   */
  async createSafe(
    tenantId: string,
    dto: CreateNotificationDto,
  ): Promise<void> {
    try {
      await this.create(tenantId, dto);
    } catch (error) {
      this.logger.warn(
        `Echec de creation de notification pour le tenant ${tenantId}: ${
          (error as Error).message
        }`,
      );
    }
  }

  async findAll(
    tenantId: string,
    pagination: PaginationDto,
    onlyUnread = false,
  ): Promise<PaginatedResult<NotificationDocument>> {
    const filter = onlyUnread ? { isRead: false } : {};
    const model = this.model(tenantId);
    const [items, total] = await Promise.all([
      model
        .find(filter)
        .sort('-createdAt')
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean()
        .exec(),
      model.countDocuments(filter),
    ]);
    return buildPaginatedResult(items, total, pagination.page, pagination.limit);
  }

  unreadCount(tenantId: string): Promise<number> {
    return this.model(tenantId).countDocuments({ isRead: false });
  }

  async markAsRead(
    tenantId: string,
    id: string,
  ): Promise<NotificationDocument> {
    const notif = await this.model(tenantId).findByIdAndUpdate(
      id,
      { isRead: true, readAt: new Date() },
      { new: true },
    );
    if (!notif) {
      throw new NotFoundException('Notification introuvable.');
    }
    return notif;
  }

  async markAllAsRead(tenantId: string): Promise<{ modified: number }> {
    const result = await this.model(tenantId).updateMany(
      { isRead: false },
      { isRead: true, readAt: new Date() },
    );
    return { modified: result.modifiedCount };
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.model(tenantId).findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Notification introuvable.');
    }
  }
}
