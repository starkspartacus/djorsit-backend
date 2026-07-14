import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import {
  ServiceCategory,
  ServiceCategoryDocument,
} from './schemas/service-category.schema';
import { Service, ServiceDocument } from './schemas/service.schema';

@Injectable()
export class CatalogService {
  constructor(
    @InjectModel(ServiceCategory.name)
    private readonly categoryModel: Model<ServiceCategoryDocument>,
    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,
  ) {}

  // ---------------------------------------------------------------- Categories
  private slugify(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  createCategory(dto: CreateCategoryDto): Promise<ServiceCategoryDocument> {
    return this.categoryModel.create({ ...dto, slug: this.slugify(dto.name) });
  }

  findCategories(includeInactive = false): Promise<ServiceCategoryDocument[]> {
    const filter = includeInactive ? {} : { isActive: true };
    return this.categoryModel.find(filter).sort({ sortOrder: 1, name: 1 }).exec();
  }

  async findCategoryById(id: string): Promise<ServiceCategoryDocument> {
    const category = await this.categoryModel.findById(id);
    if (!category) {
      throw new NotFoundException('Categorie introuvable.');
    }
    return category;
  }

  async updateCategory(
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<ServiceCategoryDocument> {
    const update: Record<string, unknown> = { ...dto };
    if (dto.name) {
      update.slug = this.slugify(dto.name);
    }
    const category = await this.categoryModel.findByIdAndUpdate(id, update, {
      new: true,
    });
    if (!category) {
      throw new NotFoundException('Categorie introuvable.');
    }
    return category;
  }

  async removeCategory(id: string): Promise<void> {
    const result = await this.categoryModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Categorie introuvable.');
    }
  }

  // ------------------------------------------------------------------ Services
  async createService(dto: CreateServiceDto): Promise<ServiceDocument> {
    await this.findCategoryById(dto.category); // valide l'existence de la categorie
    return this.serviceModel.create(dto);
  }

  async findServices(
    pagination: PaginationDto,
    categoryId?: string,
  ): Promise<PaginatedResult<ServiceDocument>> {
    const filter: FilterQuery<ServiceDocument> = { isActive: true };
    if (categoryId) {
      filter.category = categoryId;
    }
    if (pagination.search) {
      filter.$text = { $search: pagination.search };
    }

    const [items, total] = await Promise.all([
      this.serviceModel
        .find(filter)
        .populate('category', 'name slug icon')
        .sort(pagination.sort ?? '-createdAt')
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean()
        .exec(),
      this.serviceModel.countDocuments(filter),
    ]);

    return buildPaginatedResult(items, total, pagination.page, pagination.limit);
  }

  async findServiceById(id: string): Promise<ServiceDocument> {
    const service = await this.serviceModel
      .findById(id)
      .populate('category', 'name slug icon');
    if (!service) {
      throw new NotFoundException('Service introuvable.');
    }
    return service;
  }

  async updateService(
    id: string,
    dto: UpdateServiceDto,
  ): Promise<ServiceDocument> {
    if (dto.category) {
      await this.findCategoryById(dto.category);
    }
    const service = await this.serviceModel.findByIdAndUpdate(id, dto, {
      new: true,
    });
    if (!service) {
      throw new NotFoundException('Service introuvable.');
    }
    return service;
  }

  async removeService(id: string): Promise<void> {
    const result = await this.serviceModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Service introuvable.');
    }
  }
}
