import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { ReferralStatus } from '../../../common/enums/domain.enum';

export type ReferralDocument = HydratedDocument<Referral>;

/**
 * Collection TENANT `referrals` (filleuls parraines par l'utilisateur).
 * Stockee dans la base du PARRAIN.
 */
@Schema({ timestamps: true, collection: 'referrals' })
export class Referral {
  /** Id global du filleul. */
  @Prop({ index: true })
  refereeUserId?: string;

  @Prop()
  refereeName?: string;

  @Prop()
  refereePhone?: string;

  /** Code de parrainage utilise. */
  @Prop({ required: true })
  code: string;

  @Prop({
    type: String,
    enum: Object.values(ReferralStatus),
    default: ReferralStatus.PENDING,
    index: true,
  })
  status: ReferralStatus;

  @Prop({ default: 0 })
  rewardAmount: number;

  @Prop({ default: 'XOF' })
  currency: string;

  @Prop()
  rewardedAt?: Date;
}

export const ReferralSchema = SchemaFactory.createForClass(Referral);
