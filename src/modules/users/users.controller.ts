import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { UpdateProProfileDto } from './dto/update-pro-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@ApiTags('Utilisateurs')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Profil de l’utilisateur connecte' })
  @ResponseMessage('Profil recupere')
  getMe(@CurrentUser('id') id: string) {
    return this.usersService.findById(id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Mettre a jour son profil' })
  @ResponseMessage('Profil mis a jour')
  updateMe(@CurrentUser('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Patch('me/pro-profile')
  @Roles(Role.PRO)
  @ApiOperation({ summary: 'Mettre a jour son profil professionnel' })
  @ResponseMessage('Profil professionnel mis a jour')
  updateProProfile(
    @CurrentUser('id') id: string,
    @Body() dto: UpdateProProfileDto,
  ) {
    return this.usersService.updateProProfile(id, dto);
  }
}
