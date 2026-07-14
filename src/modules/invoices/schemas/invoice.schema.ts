import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { InvoiceStatus } from '../../../common/enums/domain.enum';

export type InvoiceDocument = HydratedDocument<Invoice>;

@Schema({ _id: false })
export class InvoiceLineItem {
  @Prop({ required: true })
  label: string;

  @Prop({ default: 1, min: 0 })
  quantity: number;

  @Prop({ required: true, min: 0 })
  unitPrice: number;

  @Prop({ required: true, min: 0 })
  total: number;
}
const InvoiceLineItemSchema = SchemaFactory.createForClass(InvoiceLineItem);

/** Collection TENANT `invoices` (factures de l'utilisateur). */
@Schema({ timestamps: true, collection: 'invoices' })
export class Invoice {
  @Prop({ required: true, unique: true, index: true })
  reference: string;

  @Prop({ index: true })
  bookingId?: string;

  @Prop({ required: true })
  title: string;

  @Prop({ type: [InvoiceLineItemSchema], default: [] })
  lineItems: InvoiceLineItem[];

  @Prop({ required: true, min: 0 })
  subtotal: number;

  @Prop({ default: 0, min: 0 })
  tax: number;

  @Prop({ default: 0, min: 0 })
  discount: number;

  @Prop({ required: true, min: 0 })
  total: number;

  @Prop({ default: 'XOF' })
  currency: string;

  @Prop({
    type: String,
    enum: Object.values(InvoiceStatus),
    default: InvoiceStatus.ISSUED,
    index: true,
  })
  status: InvoiceStatus;

  @Prop({ default: () => new Date() })
  issuedAt: Date;

  @Prop()
  dueDate?: Date;

  @Prop()
  paidAt?: Date;

  @Prop()
  paymentId?: string;

  /** Cycle recurrent (ex: "mensuel") le cas echeant. */
  @Prop()
  recurringCycle?: string;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);
InvoiceSchema.index({ status: 1, issuedAt: -1 });
