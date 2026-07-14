import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DiagnosticDocument = HydratedDocument<Diagnostic>;

/**
 * Collection TENANT `diagnostics` (diagnostics photo/video d'une tache).
 */
@Schema({ timestamps: true, collection: 'diagnostics' })
export class Diagnostic {
  /** Objet concerne (ex: "Siege de voiture", "Canape"...). */
  @Prop({ required: true })
  objectType: string;

  /** Matiere (ex: "Tissu synthetique", "Cuir"...). */
  @Prop()
  material?: string;

  /** Origine supposee de la tache (cafe, huile, encre...). */
  @Prop()
  stainOrigin?: string;

  @Prop()
  description?: string;

  /** URLs des photos/videos televersees. */
  @Prop({ type: [String], default: [] })
  mediaUrls: string[];

  /** Reservation eventuellement issue de ce diagnostic. */
  @Prop({ index: true })
  bookingId?: string;

  /** Recommandation de l'expert (produit, faisabilite...). */
  @Prop()
  recommendation?: string;
}

export const DiagnosticSchema = SchemaFactory.createForClass(Diagnostic);
