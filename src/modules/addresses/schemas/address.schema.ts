import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AddressDocument = HydratedDocument<Address>;

/** Collection TENANT `addresses` (adresses de l'utilisateur). */
@Schema({ timestamps: true, collection: 'addresses' })
export class Address {
  @Prop({ required: true, trim: true })
  label: string; // ex: "Maison", "Bureau"

  @Prop({ required: true, trim: true })
  fullAddress: string;

  @Prop({ trim: true })
  city?: string;

  @Prop({ trim: true })
  commune?: string; // ex: Cocody, Yopougon...

  @Prop({ trim: true })
  details?: string; // complement / point de repere

  @Prop()
  latitude?: number;

  @Prop()
  longitude?: number;

  @Prop({ trim: true })
  contactPhone?: string;

  @Prop({ default: false })
  isDefault: boolean;
}

export const AddressSchema = SchemaFactory.createForClass(Address);
AddressSchema.index({ isDefault: -1, createdAt: -1 });
