import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

import { Role } from '../../../common/enums/role.enum';

export type UserDocument = HydratedDocument<User>;

/** Sous-document : profil professionnel (uniquement pour les intervenants). */
@Schema({ _id: false })
export class ProProfile {
  @Prop({ trim: true })
  companyName?: string;

  @Prop({ trim: true })
  bio?: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ min: 0, max: 5, default: 0 })
  rating: number;

  @Prop({ default: 0 })
  reviewsCount: number;

  @Prop({ default: 0 })
  completedInterventions: number;

  @Prop({ default: false })
  isVerified: boolean;
}
export const ProProfileSchema = SchemaFactory.createForClass(ProProfile);

/**
 * Collection GLOBALE `users`.
 * Contient tous les comptes (clients, pros, admins). L'identifiant de chaque
 * utilisateur sert egalement d'identifiant de tenant (sa base de donnees privee).
 */
@Schema({
  timestamps: true,
  collection: 'users',
  toJSON: {
    virtuals: true,
    transform: (_doc, ret) => {
      delete ret.passwordHash;
      delete ret.refreshTokenHash;
      delete ret.__v;
      return ret;
    },
  },
})
export class User {
  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ required: true, unique: true, trim: true, index: true })
  phone: string;

  @Prop({ trim: true, lowercase: true, sparse: true })
  email?: string;

  @Prop({ select: false })
  passwordHash?: string;

  @Prop({
    type: String,
    enum: Object.values(Role),
    default: Role.CLIENT,
    index: true,
  })
  role: Role;

  @Prop()
  avatarUrl?: string;

  @Prop({ unique: true, index: true })
  referralCode: string;

  @Prop({ index: true })
  referredBy?: string;

  @Prop({ default: 0 })
  referralCredits: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isPhoneVerified: boolean;

  @Prop()
  lastLoginAt?: Date;

  @Prop({ select: false })
  refreshTokenHash?: string;

  @Prop({ type: ProProfileSchema })
  proProfile?: ProProfile;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Index composites / optimisations de requetes
UserSchema.index({ fullName: 'text', phone: 'text' });
UserSchema.index({ role: 1, isActive: 1 });
