import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { NotificationType } from '../../../common/enums/domain.enum';

export type NotificationDocument = HydratedDocument<Notification>;

/** Collection TENANT `notifications`. */
@Schema({ timestamps: true, collection: 'notifications' })
export class Notification {
  @Prop({
    type: String,
    enum: Object.values(NotificationType),
    default: NotificationType.SYSTEM,
    index: true,
  })
  type: NotificationType;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  body: string;

  /** Id de la ressource liee (reservation, facture...). */
  @Prop()
  resourceId?: string;

  @Prop({ type: Object })
  data?: Record<string, unknown>;

  @Prop({ default: false, index: true })
  isRead: boolean;

  @Prop()
  readAt?: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ isRead: 1, createdAt: -1 });
