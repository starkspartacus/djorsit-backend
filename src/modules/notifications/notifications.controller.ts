import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Lister mes notifications' })
  @ResponseMessage('Notifications recuperees')
  findAll(
    @CurrentUser('tenantId') tenantId: string,
    @Query() pagination: PaginationDto,
    @Query('unread') unread?: string,
  ) {
    return this.notificationsService.findAll(
      tenantId,
      pagination,
      unread === 'true',
    );
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Nombre de notifications non lues' })
  @ResponseMessage('Compteur recupere')
  async unreadCount(@CurrentUser('tenantId') tenantId: string) {
    return { count: await this.notificationsService.unreadCount(tenantId) };
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Tout marquer comme lu' })
  @ResponseMessage('Notifications marquees comme lues')
  markAllAsRead(@CurrentUser('tenantId') tenantId: string) {
    return this.notificationsService.markAllAsRead(tenantId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Marquer une notification comme lue' })
  @ResponseMessage('Notification marquee comme lue')
  markAsRead(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.notificationsService.markAsRead(tenantId, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Supprimer une notification' })
  @ResponseMessage('Notification supprimee')
  async remove(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    await this.notificationsService.remove(tenantId, id);
    return null;
  }
}
