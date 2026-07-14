import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { PaymentMethodType } from '../../../common/enums/domain.enum';

export type PaymentMethodDocument = HydratedDocument<PaymentMethod>;

/** Collection TENANT `payment_methods` (moyens de paiement enregistres). */
@Schema({ timestamps: true, collection: 'payment_methods' })
export class PaymentMethod {
  @Prop({
    type: String,
    enum: Object.values(PaymentMethodType),
    required: true,
  })
  type: PaymentMethodType;

  @Prop({ required: true })
  label: string; // ex: "Wave - 07 xx xx xx xx"

  /** Numero mobile money (mobile money). */
  @Prop()
  phone?: string;

  /** 4 derniers chiffres (carte bancaire). */
  @Prop()
  cardLast4?: string;

  @Prop({ default: false })
  isDefault: boolean;
}

export const PaymentMethodSchema = SchemaFactory.createForClass(PaymentMethod);
