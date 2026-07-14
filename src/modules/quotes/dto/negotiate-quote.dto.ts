import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

import { QuoteActor } from '../../../common/enums/domain.enum';

/** Ajoute une proposition / contre-proposition au fil de negociation. */
export class NegotiateQuoteDto {
  @ApiProperty({ enum: QuoteActor, description: 'Auteur de la proposition' })
  @IsEnum(QuoteActor)
  author: QuoteActor;

  @ApiProperty({ example: 240000, description: 'Prix propose (F CFA)' })
  @IsNumber()
  @Min(0)
  proposedPrice: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  message?: string;
}
