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
      return 'warning';
    case 'Alternative Match':
      return 'info';
  }
}

interface MatchRecommendationCardProps {
  recommendation: MatchRecommendation;
  recipientName: string;
  donorName: string;
  canInitiate?: boolean;
  onProposeMatch?: (quantity: number) => void;
}

export function MatchRecommendationCard({
  recommendation,
  recipientName,
  donorName,
  canInitiate = false,
  onProposeMatch,
}: MatchRecommendationCardProps) {
  const {
    request,
    offer,
    matchLabel,
    availableOfferQuantity,
    remainingRequestQuantity,
    maxAllocatableQuantity,
    reasonSummary,
  } = recommendation;

  const [quantity, setQuantity] = useState<number>(maxAllocatableQuantity);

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
            Sisa kebutuhan: {remainingRequestQuantity} unit • {request.region}
          </p>
        </div>

        <div className="hidden justify-center text-forest sm:flex">
          <ArrowLeftRight className="h-5 w-5" strokeWidth={1.75} />
        </div>

        <div className="rounded-lg border border-border bg-sage/40 p-3">
          <p className="text-xs font-medium text-muted">Offer • {donorName}</p>
          <p className="mt-0.5 font-semibold text-ink">{offer.itemName}</p>
          <p className="mt-1 text-xs text-muted">
            Stok tersedia: {availableOfferQuantity} unit • {offer.region}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-muted">{reasonSummary}</p>
        {canInitiate && onProposeMatch && (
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
              variant="primary"
              size="sm"
              onClick={() => onProposeMatch(quantity)}
            >
              Ajukan Match
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
