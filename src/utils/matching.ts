import type {
  ItemCondition,
  ItemOffer,
  ItemRequest,
  Match,
  MatchLabel,
  MatchStatus,
} from '../types/anthrolink';

const CONDITION_RANK: Record<ItemCondition, number> = {
  Fair: 1,
  Good: 2,
  'Like New': 3,
  New: 4,
};

const RESERVED_STATUSES: ReadonlySet<MatchStatus> = new Set([
  'Awaiting Confirmation',
  'Confirmed',
  'Handover',
]);

// Grup sinonim deterministik untuk mencocokkan variasi nama barang yang umum
// tanpa menghasilkan false positive dari kata kunci acak.
const COMPATIBLE_ITEM_GROUPS: readonly (readonly string[])[] = [
  ['buku tulis', 'buku tulis sekolah', 'buku tulis alat tulis', 'notebook', 'notebooks', 'buku catatan'],
  ['buku sekolah', 'school book', 'textbook', 'buku pelajaran'],
  ['jaket anak', 'jaket hangat anak', 'kids jacket'],
  ['lampu belajar', 'lampu belajar led', 'lampu meja', 'desk lamp'],
  ['kereta dorong bayi', 'stroller', 'kereta dorong bayi stroller'],
  ['blender', 'blender dapur'],
];

export interface QuantityBreakdown {
  totalQuantity: number;
  reservedQuantity: number;
  completedQuantity: number;
  availableOrRemainingQuantity: number;
}

export interface MatchRecommendation {
  request: ItemRequest;
  offer: ItemOffer;
  matchLabel: MatchLabel;
  sameRegion: boolean;
  availableOfferQuantity: number;
  remainingRequestQuantity: number;
  maxAllocatableQuantity: number;
  reasonSummary: string;
}

export interface ManualMatchValidationInput {
  request: ItemRequest | undefined;
  offer: ItemOffer | undefined;
  requestedQuantity: number;
  matches: Match[];
}

export interface ManualMatchValidationResult {
  isValid: boolean;
  errors: string[];
  maxAllocatableQuantity: number;
  matchLabel: MatchLabel | null;
  availableOfferAfter: number;
  remainingRequestAfter: number;
}

export function normalizeItemName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[&()\-_,./]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeRegion(region: string): string {
  return region.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function isConditionCompatible(
  offerCondition: ItemCondition,
  requiredCondition: ItemCondition,
): boolean {
  return CONDITION_RANK[offerCondition] >= CONDITION_RANK[requiredCondition];
}

function tokenize(normalized: string): string[] {
  return normalized ? normalized.split(' ') : [];
}

function hasContiguousTokenSequence(haystack: string[], needle: string[]): boolean {
  if (needle.length === 0 || needle.length > haystack.length) {
    return false;
  }
  for (let i = 0; i <= haystack.length - needle.length; i += 1) {
    let allMatch = true;
    for (let j = 0; j < needle.length; j += 1) {
      if (haystack[i + j] !== needle[j]) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      return true;
    }
  }
  return false;
}

export function areItemsCompatible(requestItemName: string, offerItemName: string): boolean {
  const normReq = normalizeItemName(requestItemName);
  const normOff = normalizeItemName(offerItemName);

  if (!normReq || !normOff) {
    return false;
  }

  if (normReq === normOff) {
    return true;
  }

  const reqTokens = tokenize(normReq);
  const offTokens = tokenize(normOff);

  for (const group of COMPATIBLE_ITEM_GROUPS) {
    const reqInGroup = group.some((term) => {
      const termTokens = tokenize(term);
      return normReq === term || hasContiguousTokenSequence(reqTokens, termTokens);
    });
    const offInGroup = group.some((term) => {
      const termTokens = tokenize(term);
      return normOff === term || hasContiguousTokenSequence(offTokens, termTokens);
    });
    if (reqInGroup && offInGroup) {
      return true;
    }
  }

  // Izinkan kecocokan hanya jika seluruh frasa (minimal 2 kata) muncul sebagai urutan token utuh
  if (reqTokens.length >= 2 && hasContiguousTokenSequence(offTokens, reqTokens)) {
    return true;
  }
  if (offTokens.length >= 2 && hasContiguousTokenSequence(reqTokens, offTokens)) {
    return true;
  }

  return false;
}

export function getOfferQuantityBreakdown(
  offer: ItemOffer,
  matches: Match[],
): QuantityBreakdown {
  let reservedQuantity = 0;
  let completedQuantity = 0;

  for (const match of matches) {
    if (match.offerId !== offer.id) {
      continue;
    }
    if (RESERVED_STATUSES.has(match.status)) {
      reservedQuantity += match.quantity;
    } else if (match.status === 'Completed') {
      completedQuantity += match.quantity;
    }
  }

  const availableOrRemainingQuantity = Math.max(
    0,
    offer.quantity - reservedQuantity - completedQuantity,
  );

  return {
    totalQuantity: offer.quantity,
    reservedQuantity,
    completedQuantity,
    availableOrRemainingQuantity,
  };
}

export function getRequestQuantityBreakdown(
  request: ItemRequest,
  matches: Match[],
): QuantityBreakdown {
  let reservedQuantity = 0;
  let completedQuantity = 0;

  for (const match of matches) {
    if (match.requestId !== request.id) {
      continue;
    }
    if (RESERVED_STATUSES.has(match.status)) {
      reservedQuantity += match.quantity;
    } else if (match.status === 'Completed') {
      completedQuantity += match.quantity;
    }
  }

  const availableOrRemainingQuantity = Math.max(
    0,
    request.quantity - reservedQuantity - completedQuantity,
  );

  return {
    totalQuantity: request.quantity,
    reservedQuantity,
    completedQuantity,
    availableOrRemainingQuantity,
  };
}

export function getMaxAllocatableQuantity(
  request: ItemRequest,
  offer: ItemOffer,
  matches: Match[],
): number {
  const offerAvailable = getOfferQuantityBreakdown(offer, matches).availableOrRemainingQuantity;
  const requestRemaining = getRequestQuantityBreakdown(request, matches).availableOrRemainingQuantity;
  return Math.min(offerAvailable, requestRemaining);
}

/**
 * Prioritas label deterministik:
 * 1. Wilayah sama & stok mencukupi seluruh sisa kebutuhan -> High Match
 * 2. Wilayah sama & stok hanya memenuhi sebagian sisa kebutuhan -> Partial Match
 * 3. Wilayah berbeda namun seluruh syarat utama terpenuhi -> Alternative Match
 */
export function determineMatchLabel(
  sameRegion: boolean,
  availableOfferQuantity: number,
  remainingRequestQuantity: number,
): MatchLabel {
  if (sameRegion && availableOfferQuantity >= remainingRequestQuantity) {
    return 'High Match';
  }
  if (sameRegion) {
    return 'Partial Match';
  }
  return 'Alternative Match';
}

const LABEL_PRIORITY: Record<MatchLabel, number> = {
  'High Match': 1,
  'Partial Match': 2,
  'Alternative Match': 3,
};

export function evaluateMatchPair(
  request: ItemRequest,
  offer: ItemOffer,
  matches: Match[],
): MatchRecommendation | null {
  if (request.status === 'Fulfilled' || offer.status === 'Fulfilled') {
    return null;
  }
  if (request.userId === offer.userId) {
    return null;
  }
  if (request.category !== offer.category) {
    return null;
  }
  if (!areItemsCompatible(request.itemName, offer.itemName)) {
    return null;
  }
  if (!isConditionCompatible(offer.condition, request.conditionRequired)) {
    return null;
  }

  const availableOfferQuantity =
    getOfferQuantityBreakdown(offer, matches).availableOrRemainingQuantity;
  const remainingRequestQuantity =
    getRequestQuantityBreakdown(request, matches).availableOrRemainingQuantity;

  if (availableOfferQuantity <= 0 || remainingRequestQuantity <= 0) {
    return null;
  }

  const maxAllocatableQuantity = Math.min(availableOfferQuantity, remainingRequestQuantity);
  const sameRegion = normalizeRegion(request.region) === normalizeRegion(offer.region);
  const matchLabel = determineMatchLabel(
    sameRegion,
    availableOfferQuantity,
    remainingRequestQuantity,
  );

  const regionText = sameRegion
    ? `Wilayah sama (${request.region})`
    : `Wilayah berbeda (${request.region} ↔ ${offer.region})`;

  return {
    request,
    offer,
    matchLabel,
    sameRegion,
    availableOfferQuantity,
    remainingRequestQuantity,
    maxAllocatableQuantity,
    reasonSummary: `${regionText} • Kondisi ${offer.condition} memenuhi syarat ${request.conditionRequired} • Maks. alokasi ${maxAllocatableQuantity} unit.`,
  };
}

export function findPotentialMatchesForRequest(
  request: ItemRequest,
  offers: ItemOffer[],
  matches: Match[],
): MatchRecommendation[] {
  const results: MatchRecommendation[] = [];
  for (const offer of offers) {
    const rec = evaluateMatchPair(request, offer, matches);
    if (rec) {
      results.push(rec);
    }
  }
  return results.sort(
    (a, b) =>
      LABEL_PRIORITY[a.matchLabel] - LABEL_PRIORITY[b.matchLabel] ||
      b.maxAllocatableQuantity - a.maxAllocatableQuantity,
  );
}

export function findPotentialMatchesForOffer(
  offer: ItemOffer,
  requests: ItemRequest[],
  matches: Match[],
): MatchRecommendation[] {
  const results: MatchRecommendation[] = [];
  for (const request of requests) {
    const rec = evaluateMatchPair(request, offer, matches);
    if (rec) {
      results.push(rec);
    }
  }
  return results.sort(
    (a, b) =>
      LABEL_PRIORITY[a.matchLabel] - LABEL_PRIORITY[b.matchLabel] ||
      b.maxAllocatableQuantity - a.maxAllocatableQuantity,
  );
}

export function findAllPotentialMatches(
  requests: ItemRequest[],
  offers: ItemOffer[],
  matches: Match[],
): MatchRecommendation[] {
  const results: MatchRecommendation[] = [];
  for (const request of requests) {
    for (const offer of offers) {
      const rec = evaluateMatchPair(request, offer, matches);
      if (rec) {
        results.push(rec);
      }
    }
  }
  return results.sort(
    (a, b) =>
      LABEL_PRIORITY[a.matchLabel] - LABEL_PRIORITY[b.matchLabel] ||
      b.maxAllocatableQuantity - a.maxAllocatableQuantity,
  );
}

export function validateManualMatch({
  request,
  offer,
  requestedQuantity,
  matches,
}: ManualMatchValidationInput): ManualMatchValidationResult {
  const errors: string[] = [];

  if (!request || !offer) {
    return {
      isValid: false,
      errors: ['Request dan Offer harus tersedia untuk melakukan pencocokan.'],
      maxAllocatableQuantity: 0,
      matchLabel: null,
      availableOfferAfter: 0,
      remainingRequestAfter: 0,
    };
  }

  if (request.status === 'Fulfilled') {
    errors.push('Request ini sudah berstatus Fulfilled dan tidak dapat dicocokkan lagi.');
  }
  if (offer.status === 'Fulfilled') {
    errors.push('Offer ini sudah berstatus Fulfilled dan tidak dapat dicocokkan lagi.');
  }
  if (request.userId === offer.userId) {
    errors.push('Tidak dapat mencocokkan Request dan Offer milik akun yang sama (self-match).');
  }
  if (request.category !== offer.category) {
    errors.push('Kategori Request dan Offer harus sama.');
  }
  if (!areItemsCompatible(request.itemName, offer.itemName)) {
    errors.push('Nama atau jenis barang Request dan Offer tidak kompatibel.');
  }
  if (!isConditionCompatible(offer.condition, request.conditionRequired)) {
    errors.push(
      `Kondisi barang (${offer.condition}) belum memenuhi kondisi minimum (${request.conditionRequired}).`,
    );
  }

  const availableOfferQuantity =
    getOfferQuantityBreakdown(offer, matches).availableOrRemainingQuantity;
  const remainingRequestQuantity =
    getRequestQuantityBreakdown(request, matches).availableOrRemainingQuantity;

  if (remainingRequestQuantity <= 0) {
    errors.push('Kebutuhan Request ini sudah terpenuhi atau sedang ditahan seluruhnya.');
  }
  if (availableOfferQuantity <= 0) {
    errors.push('Stok Offer ini sudah habis atau sedang ditahan seluruhnya.');
  }

  const maxAllocatableQuantity = Math.min(availableOfferQuantity, remainingRequestQuantity);

  if (!Number.isInteger(requestedQuantity) || requestedQuantity <= 0) {
    errors.push('Jumlah alokasi harus berupa bilangan bulat lebih dari 0.');
  } else if (maxAllocatableQuantity > 0 && requestedQuantity > maxAllocatableQuantity) {
    errors.push(
      `Jumlah alokasi (${requestedQuantity}) melebihi batas maksimum yang dapat dialokasikan (${maxAllocatableQuantity}).`,
    );
  }

  const isValid = errors.length === 0;
  const sameRegion = normalizeRegion(request.region) === normalizeRegion(offer.region);
  const matchLabel = isValid
    ? determineMatchLabel(sameRegion, availableOfferQuantity, remainingRequestQuantity)
    : null;

  return {
    isValid,
    errors,
    maxAllocatableQuantity,
    matchLabel,
    availableOfferAfter: isValid
      ? availableOfferQuantity - requestedQuantity
      : availableOfferQuantity,
    remainingRequestAfter: isValid
      ? remainingRequestQuantity - requestedQuantity
      : remainingRequestQuantity,
  };
}
