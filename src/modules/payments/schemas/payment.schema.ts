import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import {
  PaymentMethodType,
  PaymentStatus,
} from '../../../common/enums/domain.enum';

export type PaymentDocument = HydratedDocument<Payment>;

/** Collection TENANT `payments` (transactions de l'utilisateur). */
@Schema({ timestamps: true, collection: 'payments' })
export class Payment {
  @Prop({ required: true, unique: true, index: true })
  reference: string;

  @Prop({ index: true })
  invoiceId?: string;

  @Prop({ index: true })
  bookingId?: string;

  @Prop({ required: true, min: 0 })
  amount: number;

  @Prop({ default: 'XOF' })
  currency: string;

  @Prop({
    type: String,
    enum: Object.values(PaymentMethodType),
    required: true,
  })
  method: PaymentMethodType;

  @Prop({
    type: String,
    enum: Object.values(PaymentStatus),
    default: PaymentStatus.PENDING,
    index: true,
  })
  status: PaymentStatus;

  /** Numero mobile money utilise (Wave, Orange...). */
  @Prop()
  payerPhone?: string;

  /** Reference cote fournisseur de paiement. */
  @Prop()
  providerRef?: string;

  @Prop()
  paidAt?: Date;

  @Prop()
  failureReason?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
PaymentSchema.index({ status: 1, createdAt: -1 });
