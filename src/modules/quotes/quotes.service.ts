import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FilterQuery } from 'mongoose';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  NotificationType,
  QuoteActor,
  QuoteStatus,
} from '../../common/enums/domain.enum';
import { generateReference } from '../../common/utils/code-generator';
import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { NegotiateQuoteDto } from './dto/negotiate-quote.dto';
import { Quote, QuoteDocument, QuoteSchema } from './schemas/quote.schema';

@Injectable()
export class QuotesService extends TenantModelService<QuoteDocument> {
  constructor(
    tenants: TenantService,
    private readonly notifications: NotificationsService,
  ) {
    super(tenants, Quote.name, QuoteSchema);
  }

  async create(tenantId: string, dto: CreateQuoteDto): Promise<QuoteDocument> {
    return this.model(tenantId).create({
      serviceName: dto.serviceName,
      serviceId: dto.serviceId,
      location: dto.location,
      scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : undefined,
      requestedBudget: dto.requestedBudget,
      reference: generateReference('DEV'),
      status: QuoteStatus.PENDING,
      messages: dto.message
        ? [
            {
              author: QuoteActor.CLIENT,
              message: dto.message,
              proposedPrice: dto.requestedBudget,
            },
          ]
        : [],
    });
  }

  async findAll(
    tenantId: string,
    pagination: PaginationDto,
    status?: QuoteStatus,
  ): Promise<PaginatedResult<QuoteDocument>> {
    const filter: FilterQuery<QuoteDocument> = {};
    if (status) {
      filter.status = status;
    }
    if (pagination.search) {
      filter.serviceName = { $regex: pagination.search, $options: 'i' };
    }
    const model = this.model(tenantId);
    const [items, total] = await Promise.all([
      model
        .find(filter)
        .sort(pagination.sort ?? '-createdAt')
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean()
        .exec(),
      model.countDocuments(filter),
    ]);
    return buildPaginatedResult(items, total, pagination.page, pagination.limit);
  }

  async findOne(tenantId: string, id: string): Promise<QuoteDocument> {
    const quote = await this.model(tenantId).findById(id);
    if (!quote) {
      throw new NotFoundException('Devis introuvable.');
    }
    return quote;
  }

  /** Ajoute une proposition/contre-proposition et met a jour le statut. */
  async negotiate(
    tenantId: string,
    id: string,
    dto: NegotiateQuoteDto,
  ): Promise<QuoteDocument> {
    const quote = await this.findOne(tenantId, id);
    if (
      [QuoteStatus.ACCEPTED, QuoteStatus.REJECTED, QuoteStatus.EXPIRED].includes(
        quote.status,
      )
    ) {
      throw new BadRequestException('Ce devis est cloture, negociation impossible.');
    }

    quote.messages.push({
      author: dto.author,
      message: dto.message,
      proposedPrice: dto.proposedPrice,
    });

    if (dto.author === QuoteActor.PRO) {
      quote.proEstimate = dto.proposedPrice;
    } else {
      quote.requestedBudget = dto.proposedPrice;
    }
    quote.status = QuoteStatus.COUNTERED;
    await quote.save();

    await this.notifications.createSafe(tenantId, {
      type: NotificationType.QUOTE,
      title: 'Nouvelle proposition de devis',
      body: `Une nouvelle proposition (${dto.proposedPrice} F) a ete faite pour "${quote.serviceName}".`,
      resourceId: quote.id,
    });

    return quote;
  }

  async accept(
    tenantId: string,
    id: string,
    agreedPrice?: number,
  ): Promise<QuoteDocument> {
    const quote = await this.findOne(tenantId, id);
    quote.status = QuoteStatus.ACCEPTED;
    quote.agreedPrice =
      agreedPrice ?? quote.proEstimate ?? quote.requestedBudget;
    await quote.save();

    await this.notifications.createSafe(tenantId, {
      type: NotificationType.QUOTE,
      title: 'Devis accepte',
      body: `Le devis "${quote.serviceName}" a ete accepte a ${quote.agreedPrice} F.`,
      resourceId: quote.id,
    });
    return quote;
  }

  async reject(tenantId: string, id: string): Promise<QuoteDocument> {
    const quote = await this.findOne(tenantId, id);
    quote.status = QuoteStatus.REJECTED;
    await quote.save();
    return quote;
  }
}
