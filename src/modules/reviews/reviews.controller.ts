import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@ApiTags('Avis')
@ApiBearerAuth()
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Laisser un avis' })
  @ResponseMessage('Avis enregistre')
  create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister mes avis' })
  @ResponseMessage('Avis recuperes')
  findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.reviewsService.findAll(tenantId);
  }
}
