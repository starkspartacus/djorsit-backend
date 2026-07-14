import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { Role } from '../../../common/enums/role.enum';

export class RegisterDto {
  @ApiProperty({ example: 'Moussa Kone' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  fullName: string;

  @ApiProperty({ example: '+2250123456789', description: 'Numero au format international' })
  @IsString()
  @Matches(/^\+?[0-9]{8,15}$/, {
    message: 'Le numero de telephone doit contenir 8 a 15 chiffres.',
  })
  phone: string;

  @ApiProperty({ example: 'MotDePasse123', minLength: 6 })
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  password: string;

  @ApiPropertyOptional({ enum: [Role.CLIENT, Role.PRO], default: Role.CLIENT })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ example: 'CLEAN2000', description: 'Code de parrainage' })
  @IsOptional()
  @IsString()
  referralCode?: string;
}
