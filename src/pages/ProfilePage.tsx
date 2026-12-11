import { CheckCircle2, MapPin, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '../components/shared/SectionHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/useApp';

export function ProfilePage() {
  const {
    users,
    activeUser,
    activeUserId,
    requests,
    offers,
    matches,
    switchUser,
    resetDemo,
  } = useApp();

  const [confirmReset, setConfirmReset] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const userRequestsCount = requests.filter((r) => r.userId === activeUserId).length;
  const userOffersCount = offers.filter((o) => o.userId === activeUserId).length;
  const userMatchesCount = matches.filter(
    (m) => m.recipientId === activeUserId || m.donorId === activeUserId,
  ).length;

  const handleSwitchUser = (userId: string) => {
    switchUser(userId);
    setConfirmReset(false);
    const target = users.find((u) => u.id === userId);
    if (target) {
      setFeedbackMessage(`Akun simulasi diganti ke ${target.name} (${target.id}).`);
    }
  };

  const handleConfirmReset = () => {
    resetDemo();
    setConfirmReset(false);
    setFeedbackMessage(
      'Data demo berhasil di-reset ke kondisi awal dan akun aktif kembali ke Andi (U001).',
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profile & Demo Mode"
        subtitle="Satu akun untuk memberi dan meminta barang. Pergantian akun di bawah hanya simulasi prototype."
      />

      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-900"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Active Profile Card */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-forest">
              <User className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">{activeUser.name}</h2>
                <Badge>{activeUser.id}</Badge>
              </div>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                <MapPin className="h-3.5 w-3.5 text-forest" />
                {activeUser.region}
              </p>
            </div>
          </div>

          {!confirmReset ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmReset(true)}
            >
              <RefreshCw className="h-4 w-4" /> Reset Demo
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
              <span className="text-xs font-medium text-amber-900">
                Reset seluruh data demo ke awal?
              </span>
              <Button type="button" variant="primary" size="sm" onClick={handleConfirmReset}>
                Ya, Reset
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                Batal
              </Button>
            </div>
          )}
        </div>

        <p className="text-sm text-muted">{activeUser.bio}</p>

        <div className="grid grid-cols-3 gap-3 border-t border-border pt-4 text-center">
          <div className="rounded-lg bg-cream/60 p-3">
            <p className="text-lg font-bold text-forest">{userRequestsCount}</p>
            <p className="text-xs text-muted">Requests</p>
          </div>
          <div className="rounded-lg bg-cream/60 p-3">
            <p className="text-lg font-bold text-forest">{userOffersCount}</p>
            <p className="text-xs text-muted">Offers</p>
          </div>
          <div className="rounded-lg bg-cream/60 p-3">
            <p className="text-lg font-bold text-forest">{userMatchesCount}</p>
            <p className="text-xs text-muted">Matches</p>
          </div>
        </div>
      </Card>

      {/* Demo Account Switcher */}
      <Card className="space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" strokeWidth={1.75} />
          <div>
            <h3 className="text-base font-semibold text-ink">
              Demo Account Switcher (Simulasi Prototype)
            </h3>
            <p className="text-xs text-muted">
              Pilih akun demo untuk mensimulasikan interaksi antar pengguna (misalnya menyetujui
              Match atau mengonfirmasi Handover). Pergantian akun tidak menghapus data apa pun.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {users.map((user) => {
            const isSelected = user.id === activeUser.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => handleSwitchUser(user.id)}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 ${
                  isSelected
                    ? 'border-forest bg-sage/60'
                    : 'border-border bg-surface hover:bg-cream'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink">{user.name}</span>
                  <Badge variant={isSelected ? 'success' : 'default'}>{user.id}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">{user.region}</p>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
