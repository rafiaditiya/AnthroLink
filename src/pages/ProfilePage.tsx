import { MapPin, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '../components/shared/SectionHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DEMO_USERS } from '../data/staticDemoData';

export function ProfilePage() {
  const [selectedUserId, setSelectedUserId] = useState(DEMO_USERS[0].id);
  const activeUser = DEMO_USERS.find((u) => u.id === selectedUserId) ?? DEMO_USERS[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profile & Demo Mode"
        subtitle="Satu akun untuk memberi dan meminta barang. Pergantian akun di bawah hanya simulasi prototype."
      />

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

          <Button variant="outline" size="sm" disabled>
            <RefreshCw className="h-4 w-4" /> Reset Demo (Phase 8)
          </Button>
        </div>

        <p className="text-sm text-muted">{activeUser.bio}</p>
      </Card>

      {/* Demo Account Switcher */}
      <Card className="space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" strokeWidth={1.75} />
          <div>
            <h3 className="text-base font-semibold text-ink">
              Demo Account Switcher (Simulasi)
            </h3>
            <p className="text-xs text-muted">
              Pilih akun demo untuk melihat perspektif pengguna yang berbeda. Fitur ini bukan
              pergantian peran dan tidak menghapus data.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {DEMO_USERS.map((user) => {
            const isSelected = user.id === activeUser.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => setSelectedUserId(user.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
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
