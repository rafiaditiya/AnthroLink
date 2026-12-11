import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/shared/EmptyState';
import { SectionHeader } from '../components/shared/SectionHeader';
import { getMatchStatusVariant } from '../components/shared/statusBadgeHelper';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SEED_USERS } from '../data/seedData';
import type {
  ItemOffer,
  ItemRequest,
  Match,
  MatchStatus,
} from '../types/anthrolink';

type StatusFilter = 'All' | MatchStatus;

const STATUS_FILTERS: StatusFilter[] = [
  'All',
  'Awaiting Confirmation',
  'Confirmed',
  'Handover',
  'Completed',
  'Rejected',
  'Cancelled',
];

interface ActivityPageProps {
  activeUserId: string;
  requests: ItemRequest[];
  offers: ItemOffer[];
  matches: Match[];
}

function getUserName(userId: string): string {
  return SEED_USERS.find((u) => u.id === userId)?.name ?? 'Warga AnthroLink';
}

export function ActivityPage({
  activeUserId,
  requests,
  offers,
  matches,
}: ActivityPageProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const userMatches = useMemo(
    () =>
      matches.filter(
        (m) => m.recipientId === activeUserId || m.donorId === activeUserId,
      ),
    [matches, activeUserId],
  );

  const filteredMatches = useMemo(
    () =>
      userMatches.filter(
        (match) => statusFilter === 'All' || match.status === statusFilter,
      ),
    [userMatches, statusFilter],
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Activity & Match History"
        subtitle="Pantau perkembangan Request, Offer, dan status pencocokan barang milik akun aktif."
        action={
          <Link to="/explore">
            <Button variant="primary" size="sm">
              Cari Match di Explore
            </Button>
          </Link>
        }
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

      {userMatches.length === 0 ? (
        <EmptyState
          title="Belum ada aktivitas Match"
          description="Ajukan Match dari halaman Explore atau rekomendasi kecocokan otomatis untuk memulai."
          action={
            <Link to="/explore">
              <Button variant="primary" size="sm">
                Buka Explore
              </Button>
            </Link>
          }
        />
      ) : filteredMatches.length === 0 ? (
        <EmptyState
          title="Tidak ada aktivitas dengan status ini"
          description="Pilih filter status lain untuk melihat riwayat Match Anda."
        />
      ) : (
        <div className="space-y-3">
          {filteredMatches.map((match) => {
            const req = requests.find((r) => r.id === match.requestId);
            const offer = offers.find((o) => o.id === match.offerId);
            const itemName = req?.itemName ?? offer?.itemName ?? 'Barang Komunitas';
            const region = req?.region ?? offer?.region ?? '-';

            return (
              <Card
                key={match.id}
                className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={getMatchStatusVariant(match.status)}>
                      {match.status}
                    </Badge>
                    <Badge variant="info">{match.matchLabel}</Badge>
                    <span className="text-xs text-muted">#{match.id}</span>
                  </div>
                  <h3 className="text-base font-semibold text-ink">
                    {itemName} ({match.quantity} unit)
                  </h3>
                  <p className="text-xs text-muted">
                    Recipient:{' '}
                    <strong className="text-ink">{getUserName(match.recipientId)}</strong> • Donor:{' '}
                    <strong className="text-ink">{getUserName(match.donorId)}</strong> • {region}
                  </p>
                </div>

                <Link to={`/matches/${match.id}`}>
                  <Button variant="outline" size="sm">
                    Detail Match <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
