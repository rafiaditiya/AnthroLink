import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { MatchProgress } from '../components/shared/MatchProgress';
import { getMatchStatusVariant } from '../components/shared/statusBadgeHelper';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DEMO_MATCHES } from '../data/staticDemoData';

export function MatchDetailPage() {
  const { id } = useParams();
  const match = DEMO_MATCHES.find((m) => m.id === id) ?? DEMO_MATCHES[0];
  const canContactWhatsApp = match.status === 'Confirmed' || match.status === 'Handover';

  return (
    <div className="space-y-6">
      <Link
        to="/activity"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Activity
      </Link>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getMatchStatusVariant(match.status)}>{match.status}</Badge>
              <Badge variant="info">{match.matchLabel}</Badge>
              <span className="text-xs text-muted">Match #{match.id}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-forest">{match.itemName}</h1>
            <p className="mt-1 text-sm text-muted">
              Kategori: {match.category} • Jumlah dicocokkan: {match.quantity} unit • Wilayah:{' '}
              {match.region}
            </p>
          </div>
        </div>

        <MatchProgress status={match.status} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-cream/60 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Recipient (Penerima)
            </p>
            <p className="mt-1 font-semibold text-ink">{match.recipientName}</p>
            <p className="text-xs text-muted">ID Request: {match.requestId}</p>
          </div>
          <div className="rounded-lg border border-border bg-cream/60 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Donor (Pemberi)
            </p>
            <p className="mt-1 font-semibold text-ink">{match.donorName}</p>
            <p className="text-xs text-muted">ID Offer: {match.offerId}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-xs text-muted">
            Aksi transisi status dan WhatsApp Click to Chat akan diaktifkan pada Phase 6 & 7.
          </p>
          <div className="flex flex-wrap gap-2">
            {canContactWhatsApp && (
              <Button variant="gold" size="sm" disabled>
                <MessageCircle className="h-4 w-4" /> Hubungi via WhatsApp (Preview)
              </Button>
            )}
            <Button variant="primary" size="sm" disabled>
              Konfirmasi Langkah Berikutnya (Preview)
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
