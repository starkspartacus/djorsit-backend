import { Injectable } from '@nestjs/common';

import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { Review, ReviewDocument, ReviewSchema } from './schemas/review.schema';

@Injectable()
export class ReviewsService extends TenantModelService<ReviewDocument> {
  constructor(tenants: TenantService) {
    super(tenants, Review.name, ReviewSchema);
  }

  create(tenantId: string, dto: CreateReviewDto): Promise<ReviewDocument> {
    return this.model(tenantId).create(dto);
  }

  findAll(tenantId: string): Promise<ReviewDocument[]> {
    return this.model(tenantId).find().sort('-createdAt').exec();
  }
}
