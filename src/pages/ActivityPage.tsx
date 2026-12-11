import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/shared/EmptyState';
import { SectionHeader } from '../components/shared/SectionHeader';
import { getMatchStatusVariant } from '../components/shared/statusBadgeHelper';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DEMO_MATCHES, type DemoMatchStatus } from '../data/staticDemoData';

type StatusFilter = 'All' | DemoMatchStatus;

const STATUS_FILTERS: StatusFilter[] = [
  'All',
  'Awaiting Confirmation',
  'Confirmed',
  'Handover',
  'Completed',
  'Cancelled',
];

export function ActivityPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const filteredMatches = DEMO_MATCHES.filter(
    (match) => statusFilter === 'All' || match.status === statusFilter,
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Activity & Match History"
        subtitle="Pantau perkembangan Request, Offer, dan status pencocokan barang Anda (Data Demo)."
      />

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((status) => (
          <Button
            key={status}
            size="sm"
            variant={statusFilter === status ? 'primary' : 'outline'}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </Button>
        ))}
      </div>

      {filteredMatches.length === 0 ? (
        <EmptyState
          title="Tidak ada aktivitas dengan status ini"
          description="Pilih filter status lain untuk melihat riwayat Match."
        />
      ) : (
        <div className="space-y-3">
          {filteredMatches.map((match) => (
            <Card key={match.id} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={getMatchStatusVariant(match.status)}>{match.status}</Badge>
                  <Badge variant="info">{match.matchLabel}</Badge>
                  <span className="text-xs text-muted">#{match.id}</span>
                </div>
                <h3 className="text-base font-semibold text-ink">
                  {match.itemName} ({match.quantity} unit)
                </h3>
                <p className="text-xs text-muted">
                  Recipient: <strong className="text-ink">{match.recipientName}</strong> • Donor:{' '}
                  <strong className="text-ink">{match.donorName}</strong> • {match.region} •{' '}
                  {match.updatedAt}
                </p>
              </div>

              <Link to={`/matches/${match.id}`}>
                <Button variant="outline" size="sm">
                  Detail Match <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
