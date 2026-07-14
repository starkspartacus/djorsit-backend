import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateInterventionDto {
  @ApiProperty({ example: 'Lavage Complet SUV' })
  @IsString()
  @MinLength(2)
  serviceName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bookingId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  proId?: string;

  @ApiPropertyOptional({ example: 'Thomas D.' })
  @IsOptional()
  @IsString()
  proName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  proAvatarUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  proPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  destinationAddress?: string;
}
