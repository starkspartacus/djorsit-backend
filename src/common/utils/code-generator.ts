import { customAlphabet } from 'nanoid';

// Alphabet lisible (sans caracteres ambigus 0/O/1/I) pour les codes utilisateur.
const READABLE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const nanoidReadable = customAlphabet(READABLE_ALPHABET, 8);
const nanoidNumeric = customAlphabet('0123456789', 6);

/** Genere un code de parrainage unique et lisible (ex: "CLEANK4P2"). */
export function generateReferralCode(prefix = 'CLEAN'): string {
  return `${prefix}${nanoidReadable().slice(0, 5)}`;
}

/** Genere une reference lisible pour une entite (facture, devis...). */
export function generateReference(prefix: string): string {
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${nanoidNumeric()}`;
}

/** Genere un code OTP numerique. */
export function generateOtp(length = 6): string {
  return customAlphabet('0123456789', length)();
}
