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
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { Role } from '../../common/enums/role.enum';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CatalogService } from './catalog.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@ApiTags('Catalogue')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  // -------------------------------------------------------------- Categories
  @Public()
  @Get('categories')
  @ApiOperation({ summary: 'Lister les categories de services' })
  @ResponseMessage('Categories recuperees')
  findCategories() {
    return this.catalogService.findCategories();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('categories')
  @ApiOperation({ summary: '[Admin] Creer une categorie' })
  @ResponseMessage('Categorie creee')
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.catalogService.createCategory(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('categories/:id')
  @ApiOperation({ summary: '[Admin] Modifier une categorie' })
  @ResponseMessage('Categorie mise a jour')
  updateCategory(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.catalogService.updateCategory(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('categories/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '[Admin] Supprimer une categorie' })
  @ResponseMessage('Categorie supprimee')
  async removeCategory(@Param('id', ParseObjectIdPipe) id: string) {
    await this.catalogService.removeCategory(id);
    return null;
  }

  // ---------------------------------------------------------------- Services
  @Public()
  @Get('services')
  @ApiOperation({ summary: 'Lister les services (pagination + recherche)' })
  @ResponseMessage('Services recuperes')
  findServices(
    @Query() pagination: PaginationDto,
    @Query('category') category?: string,
  ) {
    return this.catalogService.findServices(pagination, category);
  }

  @Public()
  @Get('services/:id')
  @ApiOperation({ summary: 'Detail d’un service' })
  @ResponseMessage('Service recupere')
  findService(@Param('id', ParseObjectIdPipe) id: string) {
    return this.catalogService.findServiceById(id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('services')
  @ApiOperation({ summary: '[Admin] Creer un service' })
  @ResponseMessage('Service cree')
  createService(@Body() dto: CreateServiceDto) {
    return this.catalogService.createService(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('services/:id')
  @ApiOperation({ summary: '[Admin] Modifier un service' })
  @ResponseMessage('Service mis a jour')
  updateService(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateServiceDto,
  ) {
    return this.catalogService.updateService(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('services/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '[Admin] Supprimer un service' })
  @ResponseMessage('Service supprime')
  async removeService(@Param('id', ParseObjectIdPipe) id: string) {
    await this.catalogService.removeService(id);
    return null;
  }
}
