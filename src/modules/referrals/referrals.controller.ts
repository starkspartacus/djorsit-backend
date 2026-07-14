import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { ReferralsService } from './referrals.service';

@ApiTags('Parrainage')
@ApiBearerAuth()
@Controller('referrals')
export class ReferralsController {
  constructor(private readonly referralsService: ReferralsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Mon tableau de bord parrainage' })
  @ResponseMessage('Tableau de bord parrainage recupere')
  getDashboard(@CurrentUser('id') id: string) {
    return this.referralsService.getDashboard(id);
  }
}
