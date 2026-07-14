import { Injectable, NotFoundException } from '@nestjs/common';
import { FilterQuery } from 'mongoose';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import {
  BookingStatus,
  NotificationType,
} from '../../common/enums/domain.enum';
import { generateReference } from '../../common/utils/code-generator';
import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { QueryBookingDto } from './dto/query-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { Booking, BookingDocument, BookingSchema } from './schemas/booking.schema';

@Injectable()
export class BookingsService extends TenantModelService<BookingDocument> {
  constructor(
    tenants: TenantService,
    private readonly notifications: NotificationsService,
  ) {
    super(tenants, Booking.name, BookingSchema);
  }

  async create(tenantId: string, dto: CreateBookingDto): Promise<BookingDocument> {
    const supplements = dto.supplements ?? [];
    const totalAmount =
      dto.basePrice + supplements.reduce((sum, s) => sum + s.amount, 0);

    const booking = await this.model(tenantId).create({
      ...dto,
      supplements,
      totalAmount,
      reference: generateReference('RES'),
      scheduledAt: new Date(dto.scheduledAt),
      status: BookingStatus.PENDING,
      statusHistory: [{ status: BookingStatus.PENDING, at: new Date() }],
    });

    await this.notifications.createSafe(tenantId, {
      type: NotificationType.BOOKING,
      title: 'Reservation enregistree',
      body: `Votre reservation "${booking.serviceName}" a bien ete prise en compte.`,
      resourceId: booking.id,
    });

    return booking;
  }

  async findAll(
    tenantId: string,
    query: QueryBookingDto,
  ): Promise<PaginatedResult<BookingDocument>> {
    const filter: FilterQuery<BookingDocument> = {};
    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.$or = [
        { serviceName: { $regex: query.search, $options: 'i' } },
        { reference: { $regex: query.search, $options: 'i' } },
      ];
    }

    const model = this.model(tenantId);
    const [items, total] = await Promise.all([
      model
        .find(filter)
        .sort(query.sort ?? '-scheduledAt')
        .skip(query.skip)
        .limit(query.limit)
        .lean()
        .exec(),
      model.countDocuments(filter),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  async findOne(tenantId: string, id: string): Promise<BookingDocument> {
    const booking = await this.model(tenantId).findById(id);
    if (!booking) {
      throw new NotFoundException('Reservation introuvable.');
    }
    return booking;
  }

  async updateStatus(
    tenantId: string,
    id: string,
    dto: UpdateBookingStatusDto,
  ): Promise<BookingDocument> {
    const booking = await this.findOne(tenantId, id);
    booking.status = dto.status;
    booking.statusHistory.push({
      status: dto.status,
      at: new Date(),
      note: dto.note,
    });
    await booking.save();

    await this.notifications.createSafe(tenantId, {
      type: NotificationType.BOOKING,
      title: 'Statut de reservation mis a jour',
      body: `La reservation "${booking.serviceName}" est desormais : ${dto.status}.`,
      resourceId: booking.id,
    });

    return booking;
  }

  async cancel(tenantId: string, id: string): Promise<BookingDocument> {
    return this.updateStatus(tenantId, id, {
      status: BookingStatus.CANCELLED,
      note: 'Annulee par l’utilisateur',
    });
  }

  /** Statistiques rapides pour le tableau de bord. */
  async stats(tenantId: string) {
    const model = this.model(tenantId);
    const [byStatus, totalSpentAgg] = await Promise.all([
      model.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      model.aggregate([
        { $match: { status: BookingStatus.COMPLETED } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);

    const statusCounts = byStatus.reduce<Record<string, number>>((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    return {
      statusCounts,
      totalCompletedSpent: totalSpentAgg[0]?.total ?? 0,
    };
  }
}
