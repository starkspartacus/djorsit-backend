import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ServiceDocument = HydratedDocument<Service>;

export enum PricingUnit {
  FIXED = 'fixed',
  PER_HOUR = 'per_hour',
  PER_SQM = 'per_sqm',
  ON_QUOTE = 'on_quote',
}

/**
 * Collection GLOBALE `services` (catalogue commun).
 * Ex: "Lavage Complet SUV", "Nettoyage Maison", "Lavage de vitres"...
 */
@Schema({ timestamps: true, collection: 'services' })
export class Service {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'ServiceCategory',
    required: true,
    index: true,
  })
  category: Types.ObjectId;

  /** Prix de base en F CFA (XOF). */
  @Prop({ required: true, min: 0 })
  basePrice: number;

  @Prop({ default: 'XOF' })
  currency: string;

  @Prop({
    type: String,
    enum: Object.values(PricingUnit),
    default: PricingUnit.FIXED,
  })
  pricingUnit: PricingUnit;

  @Prop({ default: 60 })
  durationMinutes: number;

  @Prop({ default: 'cleaning_services' })
  icon: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);

ServiceSchema.index({ name: 'text', description: 'text' });
ServiceSchema.index({ category: 1, isActive: 1 });
