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
import { PaginationDto } from '../../common/dto/pagination.dto';
import { QuoteStatus } from '../../common/enums/domain.enum';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { NegotiateQuoteDto } from './dto/negotiate-quote.dto';
import { QuotesService } from './quotes.service';

@ApiTags('Devis')
@ApiBearerAuth()
@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @ApiOperation({ summary: 'Demander un devis' })
  @ResponseMessage('Devis cree')
  create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateQuoteDto) {
    return this.quotesService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister mes devis' })
  @ResponseMessage('Devis recuperes')
  findAll(
    @CurrentUser('tenantId') tenantId: string,
    @Query() pagination: PaginationDto,
    @Query('status') status?: QuoteStatus,
  ) {
    return this.quotesService.findAll(tenantId, pagination, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail d’un devis' })
  @ResponseMessage('Devis recupere')
  findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.quotesService.findOne(tenantId, id);
  }

  @Post(':id/negotiate')
  @ApiOperation({ summary: 'Proposer / contre-proposer un prix' })
  @ResponseMessage('Proposition enregistree')
  negotiate(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: NegotiateQuoteDto,
  ) {
    return this.quotesService.negotiate(tenantId, id, dto);
  }

  @Patch(':id/accept')
  @ApiOperation({ summary: 'Accepter un devis' })
  @ResponseMessage('Devis accepte')
  accept(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body('agreedPrice') agreedPrice?: number,
  ) {
    return this.quotesService.accept(tenantId, id, agreedPrice);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Refuser un devis' })
  @ResponseMessage('Devis refuse')
  reject(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.quotesService.reject(tenantId, id);
  }
}
