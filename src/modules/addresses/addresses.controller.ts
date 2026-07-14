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
import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@ApiTags('Adresses')
@ApiBearerAuth()
@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Post()
  @ApiOperation({ summary: 'Ajouter une adresse' })
  @ResponseMessage('Adresse ajoutee')
  create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateAddressDto) {
    return this.addressesService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister mes adresses' })
  @ResponseMessage('Adresses recuperees')
  findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.addressesService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail d’une adresse' })
  @ResponseMessage('Adresse recuperee')
  findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.addressesService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier une adresse' })
  @ResponseMessage('Adresse mise a jour')
  update(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addressesService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Supprimer une adresse' })
  @ResponseMessage('Adresse supprimee')
  async remove(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    await this.addressesService.remove(tenantId, id);
    return null;
  }
}
