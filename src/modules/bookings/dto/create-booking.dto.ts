import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

class SupplementDto {
  @ApiProperty({ example: 'Jardin' })
  @IsString()
  label: string;

  @ApiProperty({ example: 25000 })
  @IsNumber()
  @Min(0)
  amount: number;
}

class BookingAddressDto {
  @ApiProperty({ example: 'Villa Cocody, Abidjan' })
  @IsString()
  @MinLength(3)
  fullAddress: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commune?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;
}

export class CreateBookingDto {
  @ApiPropertyOptional({ description: 'Id du service (catalogue global)' })
  @IsOptional()
  @IsString()
  serviceId?: string;

  @ApiProperty({ example: 'Nettoyage Complet' })
  @IsString()
  @MinLength(2)
  serviceName: string;

  @ApiPropertyOptional({ example: 'Nettoyage Maison' })
  @IsOptional()
  @IsString()
  categoryName?: string;

  @ApiPropertyOptional({ example: 'cleaning_services' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ type: BookingAddressDto })
  @ValidateNested()
  @Type(() => BookingAddressDto)
  address: BookingAddressDto;

  @ApiProperty({ example: '2026-07-20T14:30:00.000Z' })
  @IsDateString()
  scheduledAt: string;

  @ApiProperty({ example: 85000, description: 'Prix de base en F CFA' })
  @IsNumber()
  @Min(0)
  basePrice: number;

  @ApiPropertyOptional({ type: [SupplementDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SupplementDto)
  supplements?: SupplementDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Id d’un diagnostic photo lie' })
  @IsOptional()
  @IsString()
  diagnosticId?: string;
}
