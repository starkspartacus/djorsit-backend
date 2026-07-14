import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { InvoiceStatus } from '../../common/enums/domain.enum';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { InvoicesService } from './invoices.service';

@ApiTags('Factures')
@ApiBearerAuth()
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @ApiOperation({ summary: 'Emettre une facture' })
  @ResponseMessage('Facture creee')
  create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateInvoiceDto) {
    return this.invoicesService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister mes factures' })
  @ResponseMessage('Factures recuperees')
  findAll(
    @CurrentUser('tenantId') tenantId: string,
    @Query() pagination: PaginationDto,
    @Query('status') status?: InvoiceStatus,
  ) {
    return this.invoicesService.findAll(tenantId, pagination, status);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Totaux payes / en attente' })
  @ResponseMessage('Resume recupere')
  summary(@CurrentUser('tenantId') tenantId: string) {
    return this.invoicesService.summary(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail d’une facture' })
  @ResponseMessage('Facture recuperee')
  findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.invoicesService.findOne(tenantId, id);
  }
}
