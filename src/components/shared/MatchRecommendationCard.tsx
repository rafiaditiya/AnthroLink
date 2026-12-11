import { ArrowLeftRight } from 'lucide-react';
import { useState } from 'react';
import type { MatchLabel } from '../../types/anthrolink';
import type { MatchRecommendation } from '../../utils/matching';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

function getLabelVariant(label: MatchLabel) {
  switch (label) {
    case 'High Match':
      return 'success';
    case 'Partial Match':
    case 'Lower-Condition Alternative':
      return 'warning';
    case 'Alternative Match':
      return 'info';
  }
}

interface MatchRecommendationCardProps {
  recommendation: MatchRecommendation;
  recipientName: string;
  donorName: string;
  activeUserId: string;
  onProposeMatch?: (quantity: number, allowConditionOverride: boolean) => void;
}

export function MatchRecommendationCard({
  recommendation,
  recipientName,
  donorName,
  activeUserId,
  onProposeMatch,
}: MatchRecommendationCardProps) {
  const {
    request,
    offer,
    matchLabel,
    requiresConditionOverride,
    availableOfferQuantity,
    remainingRequestQuantity,
    maxAllocatableQuantity,
    reasonSummary,
  } = recommendation;

  const [quantity, setQuantity] = useState<number>(maxAllocatableQuantity);

  const isRequestOwner = activeUserId === request.userId;
  const isParticipant = isRequestOwner || activeUserId === offer.userId;
  const canSubmit = Boolean(
    onProposeMatch &&
      (requiresConditionOverride ? isRequestOwner : isParticipant),
  );

  return (
    <Card className="space-y-3 bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant={getLabelVariant(matchLabel)}>{matchLabel}</Badge>
          <span className="text-xs font-medium text-muted">{request.category}</span>
        </div>
        <span className="text-xs font-semibold text-forest">
          Maks. Alokasi: {maxAllocatableQuantity} unit
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-border bg-cream/60 p-3">
          <p className="text-xs font-medium text-muted">Request • {recipientName}</p>
          <p className="mt-0.5 font-semibold text-ink">{request.itemName}</p>
          <p className="mt-1 text-xs text-muted">
            Sisa: {remainingRequestQuantity} unit • Syarat: {request.conditionRequired} •{' '}
            {request.region}
          </p>
        </div>

        <div className="hidden justify-center text-forest sm:flex">
          <ArrowLeftRight className="h-5 w-5" strokeWidth={1.75} />
        </div>

        <div className="rounded-lg border border-border bg-sage/40 p-3">
          <p className="text-xs font-medium text-muted">Offer • {donorName}</p>
          <p className="mt-0.5 font-semibold text-ink">{offer.itemName}</p>
          <p className="mt-1 text-xs text-muted">
            Tersedia: {availableOfferQuantity} unit • Kondisi: {offer.condition} • {offer.region}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-muted">{reasonSummary}</p>
        {canSubmit && onProposeMatch ? (
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`qty-${request.id}-${offer.id}`}>
              Jumlah alokasi
            </label>
            <input
              id={`qty-${request.id}-${offer.id}`}
              type="number"
              min={1}
              max={maxAllocatableQuantity}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-16 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm text-ink focus:border-forest focus:outline-none"
            />
            <Button
              type="button"
              variant={requiresConditionOverride ? 'gold' : 'primary'}
              size="sm"
              onClick={() => onProposeMatch(quantity, requiresConditionOverride)}
            >
              {requiresConditionOverride ? 'Terima Kondisi Ini' : 'Ajukan Match'}
            </Button>
          </div>
        ) : requiresConditionOverride && isParticipant ? (
          <span className="text-xs font-medium text-amber-800">
            Menunggu pemilik Request menyetujui kondisi lebih rendah.
          </span>
        ) : null}
      </div>
    </Card>
  );
}
