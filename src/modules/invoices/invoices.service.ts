import { Injectable, NotFoundException } from '@nestjs/common';
import { FilterQuery } from 'mongoose';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  InvoiceStatus,
  NotificationType,
} from '../../common/enums/domain.enum';
import { generateReference } from '../../common/utils/code-generator';
import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { Invoice, InvoiceDocument, InvoiceSchema } from './schemas/invoice.schema';

@Injectable()
export class InvoicesService extends TenantModelService<InvoiceDocument> {
  constructor(
    tenants: TenantService,
    private readonly notifications: NotificationsService,
  ) {
    super(tenants, Invoice.name, InvoiceSchema);
  }

  async create(tenantId: string, dto: CreateInvoiceDto): Promise<InvoiceDocument> {
    const lineItems = dto.lineItems.map((item) => ({
      label: item.label,
      quantity: item.quantity ?? 1,
      unitPrice: item.unitPrice,
      total: (item.quantity ?? 1) * item.unitPrice,
    }));
    const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
    const total = subtotal + (dto.tax ?? 0) - (dto.discount ?? 0);

    const invoice = await this.model(tenantId).create({
      title: dto.title,
      bookingId: dto.bookingId,
      lineItems,
      subtotal,
      tax: dto.tax ?? 0,
      discount: dto.discount ?? 0,
      total,
      reference: generateReference('INV'),
      status: InvoiceStatus.ISSUED,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      recurringCycle: dto.recurringCycle,
    });

    await this.notifications.createSafe(tenantId, {
      type: NotificationType.INVOICE,
      title: 'Nouvelle facture',
      body: `Facture ${invoice.reference} de ${invoice.total} F emise.`,
      resourceId: invoice.id,
    });

    return invoice;
  }

  async findAll(
    tenantId: string,
    pagination: PaginationDto,
    status?: InvoiceStatus,
  ): Promise<PaginatedResult<InvoiceDocument>> {
    const filter: FilterQuery<InvoiceDocument> = {};
    if (status) {
      filter.status = status;
    }
    if (pagination.search) {
      filter.$or = [
        { title: { $regex: pagination.search, $options: 'i' } },
        { reference: { $regex: pagination.search, $options: 'i' } },
      ];
    }
    const model = this.model(tenantId);
    const [items, total] = await Promise.all([
      model
        .find(filter)
        .sort(pagination.sort ?? '-issuedAt')
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean()
        .exec(),
      model.countDocuments(filter),
    ]);
    return buildPaginatedResult(items, total, pagination.page, pagination.limit);
  }

  async findOne(tenantId: string, id: string): Promise<InvoiceDocument> {
    const invoice = await this.model(tenantId).findById(id);
    if (!invoice) {
      throw new NotFoundException('Facture introuvable.');
    }
    return invoice;
  }

  /** Marque une facture comme payee (appele par le module Paiements). */
  async markAsPaid(
    tenantId: string,
    id: string,
    paymentId?: string,
  ): Promise<InvoiceDocument> {
    const invoice = await this.findOne(tenantId, id);
    invoice.status = InvoiceStatus.PAID;
    invoice.paidAt = new Date();
    if (paymentId) {
      invoice.paymentId = paymentId;
    }
    await invoice.save();
    return invoice;
  }

  /** Totaux payes / en attente pour le tableau de bord. */
  async summary(tenantId: string) {
    const model = this.model(tenantId);
    const agg = await model.aggregate([
      { $group: { _id: '$status', total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]);
    const summary = agg.reduce<Record<string, { total: number; count: number }>>(
      (acc, cur) => {
        acc[cur._id] = { total: cur.total, count: cur.count };
        return acc;
      },
      {},
    );
    return {
      paid: summary[InvoiceStatus.PAID]?.total ?? 0,
      pending: summary[InvoiceStatus.ISSUED]?.total ?? 0,
      overdue: summary[InvoiceStatus.OVERDUE]?.total ?? 0,
      byStatus: summary,
    };
  }
}
