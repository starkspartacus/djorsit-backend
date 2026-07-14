import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: '+2250123456789' })
  @IsString()
  @Matches(/^\+?[0-9]{8,15}$/, {
    message: 'Numero de telephone invalide.',
  })
  phone: string;

  @ApiProperty({ example: 'MotDePasse123' })
  @IsString()
  @MinLength(6)
  password: string;
}
