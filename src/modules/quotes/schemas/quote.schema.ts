import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { QuoteActor, QuoteStatus } from '../../../common/enums/domain.enum';

export type QuoteDocument = HydratedDocument<Quote>;

/** Un message / une proposition dans le fil de negociation. */
@Schema({ _id: true, timestamps: { createdAt: true, updatedAt: false } })
export class QuoteMessage {
  @Prop({ type: String, enum: Object.values(QuoteActor), required: true })
  author: QuoteActor;

  @Prop()
  message?: string;

  /** Prix propose avec ce message (F CFA), si applicable. */
  @Prop({ min: 0 })
  proposedPrice?: number;
}
const QuoteMessageSchema = SchemaFactory.createForClass(QuoteMessage);

/**
 * Collection TENANT `quotes` (devis & negociations de l'utilisateur).
 */
@Schema({ timestamps: true, collection: 'quotes' })
export class Quote {
  @Prop({ required: true, unique: true, index: true })
  reference: string;

  @Prop({ required: true })
  serviceName: string;

  @Prop()
  serviceId?: string;

  @Prop()
  clientName?: string;

  @Prop()
  proName?: string;

  @Prop()
  location?: string;

  @Prop()
  scheduledDate?: Date;

  /** Budget propose par le client. */
  @Prop({ min: 0 })
  requestedBudget?: number;

  /** Estimation initiale du pro. */
  @Prop({ min: 0 })
  proEstimate?: number;

  /** Prix final convenu. */
  @Prop({ min: 0 })
  agreedPrice?: number;

  @Prop({ default: 'XOF' })
  currency: string;

  @Prop({
    type: String,
    enum: Object.values(QuoteStatus),
    default: QuoteStatus.PENDING,
    index: true,
  })
  status: QuoteStatus;

  @Prop({ type: [QuoteMessageSchema], default: [] })
  messages: QuoteMessage[];

  /** Reservation creee a l'acceptation du devis. */
  @Prop()
  bookingId?: string;
}

export const QuoteSchema = SchemaFactory.createForClass(Quote);
QuoteSchema.index({ status: 1, createdAt: -1 });
