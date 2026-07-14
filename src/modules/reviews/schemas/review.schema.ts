import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ReviewDocument = HydratedDocument<Review>;

/** Collection TENANT `reviews` (avis laisses par l'utilisateur). */
@Schema({ timestamps: true, collection: 'reviews' })
export class Review {
  @Prop({ index: true })
  proId?: string;

  @Prop()
  proName?: string;

  @Prop({ index: true })
  bookingId?: string;

  @Prop()
  serviceName?: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop()
  comment?: string;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
