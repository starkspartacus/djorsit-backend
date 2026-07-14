import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateQuoteDto {
  @ApiProperty({ example: 'Nettoyage complet - Appartement T3' })
  @IsString()
  @MinLength(2)
  serviceName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  serviceId?: string;

  @ApiPropertyOptional({ example: 'Paris 15e / Cocody' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @ApiProperty({ example: 185000, description: 'Budget propose (F CFA)' })
  @IsNumber()
  @Min(0)
  requestedBudget: number;

  @ApiPropertyOptional({ description: 'Message accompagnant la demande' })
  @IsOptional()
  @IsString()
  message?: string;
}
