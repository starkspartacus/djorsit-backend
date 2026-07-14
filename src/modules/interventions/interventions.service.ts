import { Injectable, NotFoundException } from '@nestjs/common';

import {
  InterventionStatus,
  NotificationType,
} from '../../common/enums/domain.enum';
import { generateReference } from '../../common/utils/code-generator';
import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateInterventionDto } from './dto/create-intervention.dto';
import {
  UpdateInterventionStatusDto,
  UpdateProLocationDto,
} from './dto/update-intervention.dto';
import {
  Intervention,
  InterventionDocument,
  InterventionSchema,
} from './schemas/intervention.schema';

@Injectable()
export class InterventionsService extends TenantModelService<InterventionDocument> {
  constructor(
    tenants: TenantService,
    private readonly notifications: NotificationsService,
  ) {
    super(tenants, Intervention.name, InterventionSchema);
  }

  create(
    tenantId: string,
    dto: CreateInterventionDto,
  ): Promise<InterventionDocument> {
    return this.model(tenantId).create({
      serviceName: dto.serviceName,
      bookingId: dto.bookingId,
      proId: dto.proId,
      proName: dto.proName,
      proAvatarUrl: dto.proAvatarUrl,
      proPhone: dto.proPhone,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      destination: dto.destinationAddress
        ? { address: dto.destinationAddress }
        : undefined,
      reference: generateReference('INT'),
      status: InterventionStatus.SCHEDULED,
      timeline: [
        { status: InterventionStatus.SCHEDULED, label: 'Intervention planifiee' },
      ],
    });
  }

  findAll(tenantId: string): Promise<InterventionDocument[]> {
    return this.model(tenantId).find().sort('-scheduledAt').exec();
  }

  async findOne(tenantId: string, id: string): Promise<InterventionDocument> {
    const intervention = await this.model(tenantId).findById(id);
    if (!intervention) {
      throw new NotFoundException('Intervention introuvable.');
    }
    return intervention;
  }

  async updateStatus(
    tenantId: string,
    id: string,
    dto: UpdateInterventionStatusDto,
  ): Promise<InterventionDocument> {
    const intervention = await this.findOne(tenantId, id);

    if (dto.status) {
      intervention.status = dto.status;
      intervention.timeline.push({
        status: dto.status,
        label: dto.label,
        at: new Date(),
      });
      // Progression automatique selon le statut.
      const autoProgress: Record<InterventionStatus, number> = {
        [InterventionStatus.SCHEDULED]: 0,
        [InterventionStatus.EN_ROUTE]: 25,
        [InterventionStatus.IN_PROGRESS]: 65,
        [InterventionStatus.COMPLETED]: 100,
        [InterventionStatus.CANCELLED]: intervention.progress,
      };
      intervention.progress = dto.progress ?? autoProgress[dto.status];
    } else if (typeof dto.progress === 'number') {
      intervention.progress = dto.progress;
    }

    await intervention.save();

    await this.notifications.createSafe(tenantId, {
      type: NotificationType.INTERVENTION,
      title: 'Suivi d’intervention',
      body: `"${intervention.serviceName}" : ${intervention.status} (${intervention.progress}%).`,
      resourceId: intervention.id,
    });

    return intervention;
  }

  async updateProLocation(
    tenantId: string,
    id: string,
    dto: UpdateProLocationDto,
  ): Promise<InterventionDocument> {
    const intervention = await this.findOne(tenantId, id);
    intervention.proLocation = {
      latitude: dto.latitude,
      longitude: dto.longitude,
      address: dto.address,
    };
    await intervention.save();
    return intervention;
  }
}
