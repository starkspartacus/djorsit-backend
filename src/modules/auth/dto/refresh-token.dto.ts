import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ description: 'Jeton de rafraichissement' })
  @IsJWT()
  refreshToken: string;
}
