import { Injectable, NotFoundException } from '@nestjs/common';

import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';
import {
  Diagnostic,
  DiagnosticDocument,
  DiagnosticSchema,
} from './schemas/diagnostic.schema';

@Injectable()
export class DiagnosticsService extends TenantModelService<DiagnosticDocument> {
  constructor(tenants: TenantService) {
    super(tenants, Diagnostic.name, DiagnosticSchema);
  }

  create(
    tenantId: string,
    dto: CreateDiagnosticDto,
  ): Promise<DiagnosticDocument> {
    return this.model(tenantId).create({ ...dto, mediaUrls: dto.mediaUrls ?? [] });
  }

  findAll(tenantId: string): Promise<DiagnosticDocument[]> {
    return this.model(tenantId).find().sort('-createdAt').exec();
  }

  async findOne(tenantId: string, id: string): Promise<DiagnosticDocument> {
    const diagnostic = await this.model(tenantId).findById(id);
    if (!diagnostic) {
      throw new NotFoundException('Diagnostic introuvable.');
    }
    return diagnostic;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.model(tenantId).findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Diagnostic introuvable.');
    }
  }
}
