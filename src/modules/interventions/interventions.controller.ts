import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CreateInterventionDto } from './dto/create-intervention.dto';
import {
  UpdateInterventionStatusDto,
  UpdateProLocationDto,
} from './dto/update-intervention.dto';
import { InterventionsService } from './interventions.service';

@ApiTags('Interventions')
@ApiBearerAuth()
@Controller('interventions')
export class InterventionsController {
  constructor(private readonly interventionsService: InterventionsService) {}

  @Post()
  @ApiOperation({ summary: 'Creer une intervention' })
  @ResponseMessage('Intervention creee')
  create(
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: CreateInterventionDto,
  ) {
    return this.interventionsService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister mes interventions' })
  @ResponseMessage('Interventions recuperees')
  findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.interventionsService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Suivi detaille d’une intervention' })
  @ResponseMessage('Intervention recuperee')
  findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.interventionsService.findOne(tenantId, id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Mettre a jour le statut / la progression' })
  @ResponseMessage('Intervention mise a jour')
  updateStatus(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateInterventionStatusDto,
  ) {
    return this.interventionsService.updateStatus(tenantId, id, dto);
  }

  @Patch(':id/location')
  @ApiOperation({ summary: 'Mettre a jour la position de l’intervenant' })
  @ResponseMessage('Position mise a jour')
  updateLocation(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateProLocationDto,
  ) {
    return this.interventionsService.updateProLocation(tenantId, id, dto);
  }
}
