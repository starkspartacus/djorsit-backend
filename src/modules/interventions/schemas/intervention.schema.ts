import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { InterventionStatus } from '../../../common/enums/domain.enum';

export type InterventionDocument = HydratedDocument<Intervention>;

@Schema({ _id: false })
export class GeoPoint {
  @Prop()
  latitude?: number;

  @Prop()
  longitude?: number;

  @Prop()
  address?: string;
}
const GeoPointSchema = SchemaFactory.createForClass(GeoPoint);

@Schema({ _id: true, timestamps: { createdAt: true, updatedAt: false } })
export class InterventionStep {
  @Prop({ required: true })
  status: string;

  @Prop()
  label?: string;

  @Prop({ default: () => new Date() })
  at: Date;
}
const InterventionStepSchema = SchemaFactory.createForClass(InterventionStep);

/**
 * Collection TENANT `interventions` (suivi des prestations en cours).
 */
@Schema({ timestamps: true, collection: 'interventions' })
export class Intervention {
  @Prop({ required: true, unique: true, index: true })
  reference: string;

  @Prop({ index: true })
  bookingId?: string;

  @Prop({ required: true })
  serviceName: string;

  @Prop()
  proId?: string;

  @Prop()
  proName?: string;

  @Prop()
  proAvatarUrl?: string;

  @Prop()
  proPhone?: string;

  @Prop({
    type: String,
    enum: Object.values(InterventionStatus),
    default: InterventionStatus.SCHEDULED,
    index: true,
  })
  status: InterventionStatus;

  @Prop({ min: 0, max: 100, default: 0 })
  progress: number;

  @Prop()
  scheduledAt?: Date;

  @Prop({ type: GeoPointSchema })
  destination?: GeoPoint;

  /** Position en temps reel de l'intervenant. */
  @Prop({ type: GeoPointSchema })
  proLocation?: GeoPoint;

  @Prop({ type: [InterventionStepSchema], default: [] })
  timeline: InterventionStep[];
}

export const InterventionSchema = SchemaFactory.createForClass(Intervention);
InterventionSchema.index({ status: 1, scheduledAt: -1 });
