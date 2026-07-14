import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateProProfileDto {
  @ApiPropertyOptional({ example: 'Silk Clean SARL' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  companyName?: string;

  @ApiPropertyOptional({ example: 'Expert en nettoyage residentiel et bureaux.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({ type: [String], example: ['Lavage Auto', 'Vitres'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];
}
