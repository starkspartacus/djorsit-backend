import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
} from 'class-validator';

export class CreateDiagnosticDto {
  @ApiProperty({ example: 'Siege de voiture' })
  @IsString()
  @MinLength(2)
  objectType: string;

  @ApiPropertyOptional({ example: 'Tissu synthetique' })
  @IsOptional()
  @IsString()
  material?: string;

  @ApiPropertyOptional({ example: 'cafe' })
  @IsOptional()
  @IsString()
  stainOrigin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ type: [String], description: 'URLs des medias' })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  mediaUrls?: string[];
}
