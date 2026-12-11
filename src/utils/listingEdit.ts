import type {
  GoodsCategory,
  ItemCondition,
  ItemOffer,
  ItemRequest,
  Match,
  MatchStatus,
} from '../types/anthrolink';
import { getOfferQuantityBreakdown, getRequestQuantityBreakdown } from './matching';
import {
  normalizeText,
  normalizeWhatsAppNumber,
  validateOfferForm,
  validateRequestForm,
  type OfferFormInput,
  type RequestFormInput,
} from './validation';

const ACTIVE_MATCH_STATUSES: ReadonlySet<MatchStatus> = new Set([
  'Awaiting Confirmation',
  'Confirmed',
  'Handover',
]);

export type EditResult<T> =
  | { ok: true; updated: T }
  | { ok: false; errors: string[] };

function collectFieldErrors(errorObj: Record<string, string | undefined>): string[] {
  return Object.values(errorObj).filter((v): v is string => Boolean(v));
}

export function validateAndBuildRequestEdit({
  existing,
  input,
  matches,
  actorUserId,
}: {
  existing: ItemRequest | undefined;
  input: RequestFormInput;
  matches: Match[];
  actorUserId: string;
}): EditResult<ItemRequest> {
  if (!existing) {
    return { ok: false, errors: ['Request tidak ditemukan.'] };
  }
  if (existing.userId !== actorUserId) {
    return { ok: false, errors: ['Anda hanya dapat mengedit Request milik Anda sendiri.'] };
  }
  if (existing.status === 'Fulfilled') {
    return { ok: false, errors: ['Request yang sudah berstatus Fulfilled tidak dapat diedit.'] };
  }

  const formErrors = validateRequestForm(input);
  const errorList = collectFieldErrors(formErrors);
  if (errorList.length > 0) {
    return { ok: false, errors: errorList };
  }

  const newQty = Number(input.quantity.trim());
  const breakdown = getRequestQuantityBreakdown(existing, matches);
  const committedQty = breakdown.reservedQuantity + breakdown.completedQuantity;
  if (newQty < committedQty) {
    return {
      ok: false,
      errors: [
        `Kuantitas tidak boleh lebih kecil dari jumlah yang sudah ditahan atau selesai (${committedQty} unit).`,
      ],
    };
  }

  const hasActiveMatch = matches.some(
    (m) => m.requestId === existing.id && ACTIVE_MATCH_STATUSES.has(m.status),
  );
  const normalizedName = normalizeText(input.itemName);
  if (
    hasActiveMatch &&
    (normalizedName !== existing.itemName || input.category !== existing.category)
  ) {
    return {
      ok: false,
      errors: [
        'Nama barang dan kategori tidak dapat diubah selama masih ada Match aktif pada Request ini.',
      ],
    };
  }

  return {
    ok: true,
    updated: {
      ...existing,
      itemName: normalizedName,
      category: input.category as GoodsCategory,
      quantity: newQty,
      conditionRequired: input.conditionRequired as ItemCondition,
      description: normalizeText(input.description),
      region: normalizeText(input.region),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function validateAndBuildOfferEdit({
  existing,
  input,
  matches,
  actorUserId,
}: {
  existing: ItemOffer | undefined;
  input: OfferFormInput;
  matches: Match[];
  actorUserId: string;
}): EditResult<ItemOffer> {
  if (!existing) {
    return { ok: false, errors: ['Offer tidak ditemukan.'] };
  }
  if (existing.userId !== actorUserId) {
    return { ok: false, errors: ['Anda hanya dapat mengedit Offer milik Anda sendiri.'] };
  }
  if (existing.status === 'Fulfilled') {
    return { ok: false, errors: ['Offer yang sudah berstatus Fulfilled tidak dapat diedit.'] };
  }

  const formErrors = validateOfferForm(input);
  const errorList = collectFieldErrors(formErrors);
  if (errorList.length > 0) {
    return { ok: false, errors: errorList };
  }

  const newQty = Number(input.quantity.trim());
  const breakdown = getOfferQuantityBreakdown(existing, matches);
  const committedQty = breakdown.reservedQuantity + breakdown.completedQuantity;
  if (newQty < committedQty) {
    return {
      ok: false,
      errors: [
        `Kuantitas tidak boleh lebih kecil dari jumlah yang sudah ditahan atau selesai (${committedQty} unit).`,
      ],
    };
  }

  const hasActiveMatch = matches.some(
    (m) => m.offerId === existing.id && ACTIVE_MATCH_STATUSES.has(m.status),
  );
  const normalizedName = normalizeText(input.itemName);
  if (
    hasActiveMatch &&
    (normalizedName !== existing.itemName || input.category !== existing.category)
  ) {
    return {
      ok: false,
      errors: [
        'Nama barang dan kategori tidak dapat diubah selama masih ada Match aktif pada Offer ini.',
      ],
    };
  }

  return {
    ok: true,
    updated: {
      ...existing,
      itemName: normalizedName,
      category: input.category as GoodsCategory,
      quantity: newQty,
      condition: input.condition as ItemCondition,
      description: normalizeText(input.description),
      region: normalizeText(input.region),
      whatsappNumber: normalizeWhatsAppNumber(input.whatsappNumber),
      updatedAt: new Date().toISOString(),
    },
  };
}
