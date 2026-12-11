import type { ItemOffer, Match, MatchStatus } from '../types/anthrolink';
import { isValidIndonesianWhatsApp, normalizeWhatsAppNumber } from './validation';

const WHATSAPP_ELIGIBLE_STATUSES: ReadonlySet<MatchStatus> = new Set([
  'Confirmed',
  'Handover',
]);

export interface WhatsAppMessageContext {
  itemName: string;
  matchId: string;
}

export interface MatchWhatsAppAccessInput {
  match: Match;
  offer: ItemOffer | undefined;
  itemName: string;
  actorUserId: string;
}

export interface MatchWhatsAppAccessResult {
  canAccess: boolean;
  url: string | null;
  reason: string | null;
}

export function buildWhatsAppPrefillMessage({
  itemName,
  matchId,
}: WhatsAppMessageContext): string {
  return `Halo, saya menghubungi melalui AnthroLink terkait proses penyerahan ${itemName} (Match #${matchId}). Apakah kita bisa mengatur waktu dan tempat penyerahannya?`;
}

export function buildWhatsAppUrl(
  rawPhoneNumber: string | undefined,
  message: string,
): string | null {
  if (!rawPhoneNumber) {
    return null;
  }

  const normalized = normalizeWhatsAppNumber(rawPhoneNumber);
  if (!isValidIndonesianWhatsApp(normalized)) {
    return null;
  }

  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function getMatchWhatsAppAccess({
  match,
  offer,
  itemName,
  actorUserId,
}: MatchWhatsAppAccessInput): MatchWhatsAppAccessResult {
  const isRecipient = actorUserId === match.recipientId;
  const isDonor = actorUserId === match.donorId;

  if (!isRecipient && !isDonor) {
    return {
      canAccess: false,
      url: null,
      reason: 'Hanya pihak yang terlibat dalam Match ini yang dapat mengakses kontak WhatsApp.',
    };
  }

  if (!WHATSAPP_ELIGIBLE_STATUSES.has(match.status)) {
    return {
      canAccess: false,
      url: null,
      reason: `Kontak WhatsApp hanya tersedia saat status Confirmed atau Handover (status saat ini: ${match.status}).`,
    };
  }

  if (isDonor) {
    return {
      canAccess: false,
      url: null,
      reason: 'Nomor WhatsApp Recipient belum tersedia pada data Request saat ini.',
    };
  }

  const message = buildWhatsAppPrefillMessage({ itemName, matchId: match.id });
  const url = buildWhatsAppUrl(offer?.whatsappNumber, message);

  if (!url) {
    return {
      canAccess: false,
      url: null,
      reason: 'Nomor WhatsApp Donor tidak tersedia atau formatnya tidak valid.',
    };
  }

  return {
    canAccess: true,
    url,
    reason: null,
  };
}
