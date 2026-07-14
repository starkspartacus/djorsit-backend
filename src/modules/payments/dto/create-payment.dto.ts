import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { PaymentMethodType } from '../../../common/enums/domain.enum';

export class CreatePaymentDto {
  @ApiProperty({ example: 110000, description: 'Montant en F CFA' })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ enum: PaymentMethodType, example: PaymentMethodType.WAVE })
  @IsEnum(PaymentMethodType)
  method: PaymentMethodType;

  @ApiPropertyOptional({ description: 'Facture a regler' })
  @IsOptional()
  @IsString()
  invoiceId?: string;

  @ApiPropertyOptional({ description: 'Reservation liee' })
  @IsOptional()
  @IsString()
  bookingId?: string;

  @ApiPropertyOptional({ example: '+2250701020304' })
  @IsOptional()
  @IsString()
  payerPhone?: string;
}
