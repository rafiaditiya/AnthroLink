import type {
  ItemOffer,
  ItemRequest,
  ListingStatus,
  Match,
  MatchStatus,
} from '../types/anthrolink';
import {
  getOfferQuantityBreakdown,
  getRequestQuantityBreakdown,
  validateManualMatch,
} from './matching';

export type MatchAction =
  | 'confirm'
  | 'reject'
  | 'cancel'
  | 'start_handover'
  | 'confirm_complete';

const ACTIVE_MATCH_STATUSES: ReadonlySet<MatchStatus> = new Set([
  'Awaiting Confirmation',
  'Confirmed',
  'Handover',
]);

export interface CreateMatchInput {
  request: ItemRequest | undefined;
  offer: ItemOffer | undefined;
  quantity: number;
  actorUserId: string;
  existingMatches: Match[];
  allowConditionOverride?: boolean;
}

export type CreateMatchResult =
  | { ok: true; match: Match }
  | { ok: false; errors: string[] };

export type TransitionMatchResult =
  | { ok: true; match: Match }
  | { ok: false; error: string };

function generateMatchId(): string {
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return `M-${Date.now().toString().slice(-4)}${randomSuffix}`;
}

export function createMatch({
  request,
  offer,
  quantity,
  actorUserId,
  existingMatches,
  allowConditionOverride = false,
}: CreateMatchInput): CreateMatchResult {
  if (!request || !offer) {
    return {
      ok: false,
      errors: ['Request dan Offer harus tersedia untuk membuat Match.'],
    };
  }

  const isParticipant = actorUserId === request.userId || actorUserId === offer.userId;
  if (!isParticipant) {
    return {
      ok: false,
      errors: ['Anda hanya dapat mengajukan Match untuk Request atau Offer milik Anda sendiri.'],
    };
  }

  const hasDuplicateActiveMatch = existingMatches.some(
    (m) =>
      m.requestId === request.id &&
      m.offerId === offer.id &&
      ACTIVE_MATCH_STATUSES.has(m.status),
  );
  if (hasDuplicateActiveMatch) {
    return {
      ok: false,
      errors: ['Sudah ada Match aktif untuk pasangan Request dan Offer ini.'],
    };
  }

  const validation = validateManualMatch({
    request,
    offer,
    requestedQuantity: quantity,
    matches: existingMatches,
    allowConditionOverride,
    actorUserId,
  });

  if (!validation.isValid || !validation.matchLabel) {
    return {
      ok: false,
      errors: validation.errors,
    };
  }

  const now = new Date().toISOString();
  const match: Match = {
    id: generateMatchId(),
    requestId: request.id,
    offerId: offer.id,
    recipientId: request.userId,
    donorId: offer.userId,
    initiatedBy: actorUserId,
    quantity,
    status: 'Awaiting Confirmation',
    matchLabel: validation.matchLabel,
    completedByRecipient: false,
    completedByDonor: false,
    ...(validation.conditionOverrideApplied
      ? {
          acceptedConditionOverride: true,
          requestedMinimumCondition: request.conditionRequired,
          offeredCondition: offer.condition,
        }
      : {}),
    createdAt: now,
    updatedAt: now,
  };

  return { ok: true, match };
}

export function getAllowedMatchActions(match: Match, actorUserId: string): MatchAction[] {
  const isRecipient = actorUserId === match.recipientId;
  const isDonor = actorUserId === match.donorId;

  if (!isRecipient && !isDonor) {
    return [];
  }

  switch (match.status) {
    case 'Awaiting Confirmation': {
      if (actorUserId !== match.initiatedBy) {
        return ['confirm', 'reject'];
      }
      return ['cancel'];
    }
    case 'Confirmed':
      return ['start_handover', 'cancel'];
    case 'Handover': {
      const actions: MatchAction[] = [];
      if (isRecipient && !match.completedByRecipient) {
        actions.push('confirm_complete');
      }
      if (isDonor && !match.completedByDonor) {
        actions.push('confirm_complete');
      }
      actions.push('cancel');
      return actions;
    }
    case 'Completed':
    case 'Rejected':
    case 'Cancelled':
      return [];
  }
}

export function transitionMatchStatus(
  match: Match,
  action: MatchAction,
  actorUserId: string,
): TransitionMatchResult {
  const isParticipant =
    actorUserId === match.recipientId || actorUserId === match.donorId;
  if (!isParticipant) {
    return {
      ok: false,
      error: 'Anda tidak memiliki izin untuk mengubah status Match ini.',
    };
  }

  const allowedActions = getAllowedMatchActions(match, actorUserId);
  if (!allowedActions.includes(action)) {
    return {
      ok: false,
      error: `Aksi "${action}" tidak diizinkan pada status "${match.status}" untuk pengguna ini.`,
    };
  }

  const now = new Date().toISOString();

  switch (action) {
    case 'confirm':
      return {
        ok: true,
        match: { ...match, status: 'Confirmed', updatedAt: now },
      };
    case 'reject':
      return {
        ok: true,
        match: { ...match, status: 'Rejected', updatedAt: now },
      };
    case 'cancel':
      return {
        ok: true,
        match: { ...match, status: 'Cancelled', updatedAt: now },
      };
    case 'start_handover':
      return {
        ok: true,
        match: { ...match, status: 'Handover', updatedAt: now },
      };
    case 'confirm_complete': {
      const completedByRecipient =
        match.completedByRecipient || actorUserId === match.recipientId;
      const completedByDonor = match.completedByDonor || actorUserId === match.donorId;
      const bothCompleted = completedByRecipient && completedByDonor;

      return {
        ok: true,
        match: {
          ...match,
          completedByRecipient,
          completedByDonor,
          status: bothCompleted ? 'Completed' : 'Handover',
          updatedAt: now,
        },
      };
    }
  }
}

export function deriveRequestStatus(request: ItemRequest, matches: Match[]): ListingStatus {
  const breakdown = getRequestQuantityBreakdown(request, matches);
  if (breakdown.availableOrRemainingQuantity === 0) {
    return 'Fulfilled';
  }
  if (breakdown.reservedQuantity > 0 || breakdown.completedQuantity > 0) {
    return 'Partial';
  }
  return 'Open';
}

export function deriveOfferStatus(offer: ItemOffer, matches: Match[]): ListingStatus {
  const breakdown = getOfferQuantityBreakdown(offer, matches);
  if (breakdown.availableOrRemainingQuantity === 0) {
    return 'Fulfilled';
  }
  if (breakdown.reservedQuantity > 0 || breakdown.completedQuantity > 0) {
    return 'Partial';
  }
  return 'Open';
}
