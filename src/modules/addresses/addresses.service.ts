import { Injectable, NotFoundException } from '@nestjs/common';

import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { Address, AddressDocument, AddressSchema } from './schemas/address.schema';

@Injectable()
export class AddressesService extends TenantModelService<AddressDocument> {
  constructor(tenants: TenantService) {
    super(tenants, Address.name, AddressSchema);
  }

  async create(tenantId: string, dto: CreateAddressDto): Promise<AddressDocument> {
    const model = this.model(tenantId);
    if (dto.isDefault) {
      await model.updateMany({ isDefault: true }, { isDefault: false });
    }
    // Premiere adresse => definie par defaut automatiquement.
    const count = await model.countDocuments();
    return model.create({ ...dto, isDefault: dto.isDefault ?? count === 0 });
  }

  findAll(tenantId: string): Promise<AddressDocument[]> {
    return this.model(tenantId).find().sort({ isDefault: -1, createdAt: -1 }).exec();
  }

  async findOne(tenantId: string, id: string): Promise<AddressDocument> {
    const address = await this.model(tenantId).findById(id);
    if (!address) {
      throw new NotFoundException('Adresse introuvable.');
    }
    return address;
  }

  async update(
    tenantId: string,
    id: string,
    dto: UpdateAddressDto,
  ): Promise<AddressDocument> {
    const model = this.model(tenantId);
    if (dto.isDefault) {
      await model.updateMany({ isDefault: true }, { isDefault: false });
    }
    const address = await model.findByIdAndUpdate(id, dto, { new: true });
    if (!address) {
      throw new NotFoundException('Adresse introuvable.');
    }
    return address;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.model(tenantId).findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Adresse introuvable.');
    }
  }
}
