import { AlertTriangle, ArrowLeft, CheckCircle2, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/shared/EmptyState';
import { MatchProgress } from '../components/shared/MatchProgress';
import { getMatchStatusVariant } from '../components/shared/statusBadgeHelper';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/useApp';
import {
  getAllowedMatchActions,
  type MatchAction,
} from '../utils/matchLifecycle';
import { getMatchWhatsAppAccess } from '../utils/whatsapp';

const ACTION_CONFIG: Record<
  MatchAction,
  { label: string; variant: 'primary' | 'secondary' | 'outline' | 'gold' }
> = {
  confirm: { label: 'Setujui Match', variant: 'primary' },
  reject: { label: 'Tolak Match', variant: 'outline' },
  cancel: { label: 'Batalkan Match', variant: 'outline' },
  start_handover: { label: 'Mulai Handover', variant: 'primary' },
  confirm_complete: { label: 'Konfirmasi Selesai', variant: 'primary' },
};

export function MatchDetailPage() {
  const {
    activeUserId,
    users,
    requests,
    offers,
    matches,
    transitionMatch: onTransitionMatch,
  } = useApp();
  const { id } = useParams();

  const getUserName = (userId: string) =>
    users.find((u) => u.id === userId)?.name ?? 'Warga AnthroLink';
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const match = matches.find((m) => m.id === id);

  if (!match) {
    return (
      <div className="space-y-4">
        <Link
          to="/activity"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Activity
        </Link>
        <EmptyState
          title="Match tidak ditemukan"
          description="Match dengan ID tersebut belum ada atau belum diajukan pada sesi ini."
          action={
            <Link to="/explore">
              <Button variant="primary" size="sm">
                Buka Explore
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const request = requests.find((r) => r.id === match.requestId);
  const offer = offers.find((o) => o.id === match.offerId);
  const itemName = request?.itemName ?? offer?.itemName ?? 'Barang Komunitas';
  const allowedActions = getAllowedMatchActions(match, activeUserId);
  const waAccess = getMatchWhatsAppAccess({
    match,
    offer,
    itemName,
    actorUserId: activeUserId,
  });

  const handleOpenWhatsApp = () => {
    if (!waAccess.canAccess || !waAccess.url) {
      return;
    }
    window.open(waAccess.url, '_blank', 'noopener,noreferrer');
  };

  const handleAction = (action: MatchAction) => {
    setFeedbackError(null);
    setFeedbackSuccess(null);
    const result = onTransitionMatch(match.id, action);
    if (!result.ok) {
      setFeedbackError(result.error);
      return;
    }
    setFeedbackSuccess(`Status Match berhasil diperbarui menjadi ${result.match.status}.`);
  };

  return (
    <div className="space-y-6">
      <Link
        to="/activity"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Activity
      </Link>

      {feedbackError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-700" />
          <span>{feedbackError}</span>
        </div>
      )}

      {feedbackSuccess && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-900"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" />
          <span>{feedbackSuccess}</span>
        </div>
      )}

      <Card className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getMatchStatusVariant(match.status)}>{match.status}</Badge>
              <Badge variant="info">{match.matchLabel}</Badge>
              <span className="text-xs text-muted">Match #{match.id}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-forest">
              {request?.itemName ?? offer?.itemName ?? 'Barang Komunitas'}
            </h1>
            <p className="mt-1 text-sm text-muted">
              Kategori: {request?.category ?? offer?.category ?? '-'} • Jumlah dicocokkan:{' '}
              {match.quantity} unit • Wilayah: {request?.region ?? offer?.region ?? '-'}
            </p>
          </div>
        </div>

        <MatchProgress status={match.status} />

        {match.acceptedConditionOverride && (
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-3.5 text-xs text-sky-900">
            Penyesuaian kondisi disetujui oleh Recipient khusus untuk Match ini (Syarat minimum
            Request: <strong>{match.requestedMinimumCondition}</strong>, Kondisi ditawarkan:{' '}
            <strong>{match.offeredCondition}</strong>).
          </div>
        )}

        {match.status === 'Handover' && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            Konfirmasi selesai: Recipient ({match.completedByRecipient ? 'Sudah' : 'Belum'}) • Donor
            ({match.completedByDonor ? 'Sudah' : 'Belum'}). Match menjadi Completed setelah kedua
            pihak mengonfirmasi.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-cream/60 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Recipient (Penerima)
            </p>
            <p className="mt-1 font-semibold text-ink">{getUserName(match.recipientId)}</p>
            <p className="text-xs text-muted">
              ID Request: {match.requestId} {request ? `• ${request.itemName}` : ''}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-cream/60 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Donor (Pemberi)
            </p>
            <p className="mt-1 font-semibold text-ink">{getUserName(match.donorId)}</p>
            <p className="text-xs text-muted">
              ID Offer: {match.offerId} {offer ? `• ${offer.itemName}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="space-y-1 text-xs text-muted">
            {match.status === 'Awaiting Confirmation' &&
              match.initiatedBy === activeUserId && (
                <p>Menunggu persetujuan pihak lain. Anda dapat membatalkan jika diperlukan.</p>
              )}
            {match.status === 'Completed' && (
              <p>Serah terima telah selesai dikonfirmasi kedua pihak.</p>
            )}
            {(match.status === 'Rejected' || match.status === 'Cancelled') && (
              <p>Match dihentikan dan kuantitas telah dilepaskan.</p>
            )}
            {!waAccess.canAccess && waAccess.reason && <p>{waAccess.reason}</p>}
            {waAccess.canAccess && (
              <p>
                Koordinasi dilakukan melalui WhatsApp di tab baru. Perubahan status tetap
                dilakukan di AnthroLink.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="gold"
              size="sm"
              disabled={!waAccess.canAccess}
              onClick={handleOpenWhatsApp}
            >
              <MessageCircle className="h-4 w-4" /> Hubungi via WhatsApp
            </Button>
            {allowedActions.map((action) => {
              const cfg = ACTION_CONFIG[action];
              return (
                <Button
                  key={action}
                  type="button"
                  variant={cfg.variant}
                  size="sm"
                  onClick={() => handleAction(action)}
                >
                  {cfg.label}
                </Button>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
