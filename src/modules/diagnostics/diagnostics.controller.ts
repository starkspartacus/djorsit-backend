import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';
import { DiagnosticsService } from './diagnostics.service';

@ApiTags('Diagnostics')
@ApiBearerAuth()
@Controller('diagnostics')
export class DiagnosticsController {
  constructor(private readonly diagnosticsService: DiagnosticsService) {}

  @Post()
  @ApiOperation({ summary: 'Creer un diagnostic photo' })
  @ResponseMessage('Diagnostic cree')
  create(
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: CreateDiagnosticDto,
  ) {
    return this.diagnosticsService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister mes diagnostics' })
  @ResponseMessage('Diagnostics recuperes')
  findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.diagnosticsService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail d’un diagnostic' })
  @ResponseMessage('Diagnostic recupere')
  findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.diagnosticsService.findOne(tenantId, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Supprimer un diagnostic' })
  @ResponseMessage('Diagnostic supprime')
  async remove(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    await this.diagnosticsService.remove(tenantId, id);
    return null;
  }
}
