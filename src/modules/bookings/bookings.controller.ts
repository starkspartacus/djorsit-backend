import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { QueryBookingDto } from './dto/query-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';

@ApiTags('Reservations')
@ApiBearerAuth()
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Creer une reservation' })
  @ResponseMessage('Reservation creee')
  create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister mes reservations' })
  @ResponseMessage('Reservations recuperees')
  findAll(
    @CurrentUser('tenantId') tenantId: string,
    @Query() query: QueryBookingDto,
  ) {
    return this.bookingsService.findAll(tenantId, query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Statistiques de mes reservations' })
  @ResponseMessage('Statistiques recuperees')
  stats(@CurrentUser('tenantId') tenantId: string) {
    return this.bookingsService.stats(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail d’une reservation' })
  @ResponseMessage('Reservation recuperee')
  findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.bookingsService.findOne(tenantId, id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Mettre a jour le statut d’une reservation' })
  @ResponseMessage('Statut mis a jour')
  updateStatus(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateBookingStatusDto,
  ) {
    return this.bookingsService.updateStatus(tenantId, id, dto);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Annuler une reservation' })
  @ResponseMessage('Reservation annulee')
  cancel(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.bookingsService.cancel(tenantId, id);
  }
}
