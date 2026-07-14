import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { BookingStatus } from '../../../common/enums/domain.enum';

export type BookingDocument = HydratedDocument<Booking>;

/** Ligne de supplement facturable (ex: Jardin +25 000 F). */
@Schema({ _id: false })
export class BookingSupplement {
  @Prop({ required: true })
  label: string;

  @Prop({ required: true, min: 0 })
  amount: number;
}
const BookingSupplementSchema = SchemaFactory.createForClass(BookingSupplement);

/** Snapshot d'adresse (fige au moment de la reservation). */
@Schema({ _id: false })
export class BookingAddress {
  @Prop({ required: true })
  fullAddress: string;

  @Prop()
  commune?: string;

  @Prop()
  city?: string;

  @Prop()
  latitude?: number;

  @Prop()
  longitude?: number;
}
const BookingAddressSchema = SchemaFactory.createForClass(BookingAddress);

/** Historique de statut. */
@Schema({ _id: false })
export class BookingStatusEntry {
  @Prop({ required: true })
  status: string;

  @Prop({ default: () => new Date() })
  at: Date;

  @Prop()
  note?: string;
}
const BookingStatusEntrySchema =
  SchemaFactory.createForClass(BookingStatusEntry);

/**
 * Collection TENANT `bookings` (reservations de l'utilisateur).
 */
@Schema({ timestamps: true, collection: 'bookings' })
export class Booking {
  @Prop({ required: true, unique: true, index: true })
  reference: string;

  /** Reference du service du catalogue global (non peuplee : bases distinctes). */
  @Prop({ index: true })
  serviceId?: string;

  @Prop({ required: true })
  serviceName: string;

  @Prop()
  categoryName?: string;

  @Prop({ default: 'cleaning_services' })
  icon: string;

  @Prop({ type: BookingAddressSchema, required: true })
  address: BookingAddress;

  @Prop({ required: true, index: true })
  scheduledAt: Date;

  @Prop({
    type: String,
    enum: Object.values(BookingStatus),
    default: BookingStatus.PENDING,
    index: true,
  })
  status: BookingStatus;

  @Prop({ required: true, min: 0 })
  basePrice: number;

  @Prop({ type: [BookingSupplementSchema], default: [] })
  supplements: BookingSupplement[];

  @Prop({ required: true, min: 0 })
  totalAmount: number;

  @Prop({ default: 'XOF' })
  currency: string;

  @Prop()
  notes?: string;

  /** Pro assigne (id global de l'intervenant). */
  @Prop({ index: true })
  assignedProId?: string;

  @Prop()
  assignedProName?: string;

  /** Reference d'un diagnostic photo lie. */
  @Prop()
  diagnosticId?: string;

  @Prop({ type: [BookingStatusEntrySchema], default: [] })
  statusHistory: BookingStatusEntry[];
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
BookingSchema.index({ status: 1, scheduledAt: -1 });
