import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Paiements')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  // -------------------------------------------------------------- Transactions
  @Post()
  @ApiOperation({ summary: 'Initier un paiement' })
  @ResponseMessage('Paiement initie')
  initiate(
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: CreatePaymentDto,
  ) {
    return this.paymentsService.initiate(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Historique des paiements' })
  @ResponseMessage('Paiements recuperes')
  findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.paymentsService.findAll(tenantId);
  }

  // ---------------------------------------------------------- Moyens de paiement
  @Post('methods')
  @ApiOperation({ summary: 'Ajouter un moyen de paiement' })
  @ResponseMessage('Moyen de paiement ajoute')
  addMethod(
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: CreatePaymentMethodDto,
  ) {
    return this.paymentsService.addMethod(tenantId, dto);
  }

  @Get('methods')
  @ApiOperation({ summary: 'Lister mes moyens de paiement' })
  @ResponseMessage('Moyens de paiement recuperes')
  listMethods(@CurrentUser('tenantId') tenantId: string) {
    return this.paymentsService.listMethods(tenantId);
  }

  @Delete('methods/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Supprimer un moyen de paiement' })
  @ResponseMessage('Moyen de paiement supprime')
  async removeMethod(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    await this.paymentsService.removeMethod(tenantId, id);
    return null;
  }

  // ------------------------------------------------ Detail / callbacks (a la fin)
  @Get(':id')
  @ApiOperation({ summary: 'Detail d’un paiement' })
  @ResponseMessage('Paiement recupere')
  findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.paymentsService.findOne(tenantId, id);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: 'Confirmer un paiement (callback PSP)' })
  @ResponseMessage('Paiement confirme')
  confirm(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body('providerRef') providerRef?: string,
  ) {
    return this.paymentsService.confirm(tenantId, id, providerRef);
  }

  @Patch(':id/fail')
  @ApiOperation({ summary: 'Marquer un paiement comme echoue' })
  @ResponseMessage('Paiement marque comme echoue')
  fail(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body('reason') reason?: string,
  ) {
    return this.paymentsService.fail(tenantId, id, reason);
  }
}
