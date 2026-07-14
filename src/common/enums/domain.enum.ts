/** Statuts d'une reservation. */
export enum BookingStatus {
  PENDING = 'pending', // en attente de confirmation
  CONFIRMED = 'confirmed', // confirmee / planifiee
  IN_PROGRESS = 'in_progress', // intervention en cours
  COMPLETED = 'completed', // terminee
  CANCELLED = 'cancelled', // annulee
}

/** Statuts d'un devis / negociation. */
export enum QuoteStatus {
  PENDING = 'pending', // en attente de reponse du pro
  COUNTERED = 'countered', // contre-proposition
  ACCEPTED = 'accepted', // prix accepte
  REJECTED = 'rejected', // refuse
  EXPIRED = 'expired', // expire
}

/** Auteur d'un message / d'une proposition dans une negociation. */
export enum QuoteActor {
  CLIENT = 'client',
  PRO = 'pro',
}

/** Etapes du suivi d'intervention. */
export enum InterventionStatus {
  SCHEDULED = 'scheduled', // planifiee
  EN_ROUTE = 'en_route', // expert en route
  IN_PROGRESS = 'in_progress', // intervention en cours
  COMPLETED = 'completed', // terminee
  CANCELLED = 'cancelled', // annulee
}

/** Statuts d'une facture. */
export enum InvoiceStatus {
  DRAFT = 'draft',
  ISSUED = 'issued', // emise / en attente de paiement
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

/** Moyens de paiement disponibles (Cote d'Ivoire). */
export enum PaymentMethodType {
  WAVE = 'wave',
  ORANGE_MONEY = 'orange_money',
  MTN_MONEY = 'mtn_money',
  MOOV_MONEY = 'moov_money',
  CARD = 'card',
  CASH = 'cash',
}

/** Statuts d'un paiement. */
export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

/** Types de notification. */
export enum NotificationType {
  BOOKING = 'booking',
  QUOTE = 'quote',
  INTERVENTION = 'intervention',
  INVOICE = 'invoice',
  PAYMENT = 'payment',
  REFERRAL = 'referral',
  SYSTEM = 'system',
}

/** Statut d'un parrainage. */
export enum ReferralStatus {
  PENDING = 'pending', // filleul inscrit, en attente de 1ere reservation
  COMPLETED = 'completed', // recompense debloquee
}
