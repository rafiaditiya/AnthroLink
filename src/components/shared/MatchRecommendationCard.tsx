import { ArrowLeftRight } from 'lucide-react';
import type { MatchLabel } from '../../types/anthrolink';
import type { MatchRecommendation } from '../../utils/matching';
import { Badge } from '../ui/Badge';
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
}

export function MatchRecommendationCard({
  recommendation,
  recipientName,
  donorName,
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

      <p className="text-xs text-muted">{reasonSummary}</p>
    </Card>
  );
}
