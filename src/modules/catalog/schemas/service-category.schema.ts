import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ServiceCategoryDocument = HydratedDocument<ServiceCategory>;

/** Collection GLOBALE `service_categories` (commune a tous les utilisateurs). */
@Schema({ timestamps: true, collection: 'service_categories' })
export class ServiceCategory {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ default: 'cleaning_services' })
  icon: string;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const ServiceCategorySchema =
  SchemaFactory.createForClass(ServiceCategory);
