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
  requiresConditionOverride: boolean;
  isFuzzyMatch: boolean;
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
  allowConditionOverride?: boolean;
  actorUserId?: string;
}

export interface ManualMatchValidationResult {
  isValid: boolean;
  errors: string[];
  maxAllocatableQuantity: number;
  matchLabel: MatchLabel | null;
  availableOfferAfter: number;
  remainingRequestAfter: number;
  conditionOverrideApplied: boolean;
}

export function normalizeItemName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[&()\-_,./]/g, ' ')
    .replace(/(\d)\s+(gb|tb|mb|kg|gr|ml|l|cm|mm)\b/g, '$1$2')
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

/**
 * Menghitung Optimal String Alignment (Damerau-Levenshtein) distance
 * untuk menoleransi typo 1 karakter maupun pertukaran 2 huruf bersebelahan (mis. Laptop <-> Lapotp).
 */
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));

  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }

  return dp[m][n];
}

function areTokensFuzzySimilar(tokenA: string, tokenB: string): boolean {
  if (tokenA === tokenB) {
    return true;
  }
  const maxLen = Math.max(tokenA.length, tokenB.length);
  const minLen = Math.min(tokenA.length, tokenB.length);

  // Singkatan/kata pendek (<= 4 huruf, mis. SSD <-> SED): wajib panjang >= 3, huruf awal sama, dan jarak = 1
  if (maxLen <= 4) {
    return minLen >= 3 && tokenA[0] === tokenB[0] && damerauLevenshtein(tokenA, tokenB) === 1;
  }

  // Kata lebih panjang (>= 5 huruf, mis. Laptop <-> Lapotp, Tulis <-> Tulsi): jarak maks 1
  // Memastikan "tulis" (5) vs "tulisan" (7, jarak 2) tetap ditolak.
  return damerauLevenshtein(tokenA, tokenB) === 1;
}

export interface ItemCompatibilityResult {
  compatible: boolean;
  isFuzzy: boolean;
}

export function evaluateItemCompatibility(
  requestItemName: string,
  offerItemName: string,
): ItemCompatibilityResult {
  const normReq = normalizeItemName(requestItemName);
  const normOff = normalizeItemName(offerItemName);

  if (!normReq || !normOff) {
    return { compatible: false, isFuzzy: false };
  }

  if (normReq === normOff) {
    return { compatible: true, isFuzzy: false };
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
      return { compatible: true, isFuzzy: false };
    }
  }

  // Pencocokan frasa utuh (minimal 2 kata) pada batas token
  if (reqTokens.length >= 2 && hasContiguousTokenSequence(offTokens, reqTokens)) {
    return { compatible: true, isFuzzy: false };
  }
  if (offTokens.length >= 2 && hasContiguousTokenSequence(reqTokens, offTokens)) {
    return { compatible: true, isFuzzy: false };
  }

  // Fuzzy matching terkontrol untuk jumlah token yang sama
  if (reqTokens.length === offTokens.length) {
    let fuzzyCount = 0;
    let allTokensClose = true;

    for (let i = 0; i < reqTokens.length; i += 1) {
      if (reqTokens[i] === offTokens[i]) {
        continue;
      }
      if (areTokensFuzzySimilar(reqTokens[i], offTokens[i])) {
        fuzzyCount += 1;
      } else {
        allTokensClose = false;
        break;
      }
    }

    if (allTokensClose && fuzzyCount > 0 && fuzzyCount <= 1) {
      return { compatible: true, isFuzzy: true };
    }
  }

  return { compatible: false, isFuzzy: false };
}

export function areItemsCompatible(requestItemName: string, offerItemName: string): boolean {
  return evaluateItemCompatibility(requestItemName, offerItemName).compatible;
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
 * 1. Kondisi di bawah syarat minimum -> Lower-Condition Alternative
 * 2. Wilayah sama & stok mencukupi seluruh sisa kebutuhan -> High Match
 * 3. Wilayah sama & stok hanya memenuhi sebagian sisa kebutuhan -> Partial Match
 * 4. Wilayah berbeda namun seluruh syarat utama terpenuhi -> Alternative Match
 */
export function determineMatchLabel(
  sameRegion: boolean,
  availableOfferQuantity: number,
  remainingRequestQuantity: number,
  conditionSufficient = true,
): MatchLabel {
  if (!conditionSufficient) {
    return 'Lower-Condition Alternative';
  }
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
  'Lower-Condition Alternative': 4,
};

export interface EvaluateMatchOptions {
  includeLowerCondition?: boolean;
}

export function evaluateMatchPair(
  request: ItemRequest,
  offer: ItemOffer,
  matches: Match[],
  options: EvaluateMatchOptions = {},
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

  const itemCompat = evaluateItemCompatibility(request.itemName, offer.itemName);
  if (!itemCompat.compatible) {
    return null;
  }

  const conditionSufficient = isConditionCompatible(offer.condition, request.conditionRequired);
  if (!conditionSufficient && !options.includeLowerCondition) {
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
    conditionSufficient,
  );

  const regionText = sameRegion
    ? `Wilayah sama (${request.region})`
    : `Wilayah berbeda (${request.region} ↔ ${offer.region})`;

  const fuzzyNote = itemCompat.isFuzzy ? ' • Kemiripan nama barang (perlu tinjauan)' : '';
  const conditionText = conditionSufficient
    ? `Kondisi ${offer.condition} memenuhi syarat ${request.conditionRequired}`
    : `Kondisi ditawarkan (${offer.condition}) di bawah syarat minimum (${request.conditionRequired})`;

  return {
    request,
    offer,
    matchLabel,
    sameRegion,
    requiresConditionOverride: !conditionSufficient,
    isFuzzyMatch: itemCompat.isFuzzy,
    availableOfferQuantity,
    remainingRequestQuantity,
    maxAllocatableQuantity,
    reasonSummary: `${regionText} • ${conditionText}${fuzzyNote} • Maks. alokasi ${maxAllocatableQuantity} unit.`,
  };
}

export function findPotentialMatchesForRequest(
  request: ItemRequest,
  offers: ItemOffer[],
  matches: Match[],
  options: EvaluateMatchOptions = {},
): MatchRecommendation[] {
  const results: MatchRecommendation[] = [];
  for (const offer of offers) {
    const rec = evaluateMatchPair(request, offer, matches, options);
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
  options: EvaluateMatchOptions = {},
): MatchRecommendation[] {
  const results: MatchRecommendation[] = [];
  for (const request of requests) {
    const rec = evaluateMatchPair(request, offer, matches, options);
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
  options: EvaluateMatchOptions = {},
): MatchRecommendation[] {
  const results: MatchRecommendation[] = [];
  for (const request of requests) {
    for (const offer of offers) {
      const rec = evaluateMatchPair(request, offer, matches, options);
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
  allowConditionOverride = false,
  actorUserId,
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
      conditionOverrideApplied: false,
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

  const conditionSufficient = isConditionCompatible(offer.condition, request.conditionRequired);
  let conditionOverrideApplied = false;

  if (!conditionSufficient) {
    if (!allowConditionOverride) {
      errors.push(
        `Kondisi barang (${offer.condition}) belum memenuhi kondisi minimum (${request.conditionRequired}).`,
      );
    } else if (actorUserId !== request.userId) {
      errors.push(
        'Hanya pemilik Request yang dapat menyetujui kondisi barang di bawah syarat minimum.',
      );
    } else {
      conditionOverrideApplied = true;
    }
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
    ? determineMatchLabel(
        sameRegion,
        availableOfferQuantity,
        remainingRequestQuantity,
        conditionSufficient,
      )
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
    conditionOverrideApplied: isValid && conditionOverrideApplied,
  };
}
