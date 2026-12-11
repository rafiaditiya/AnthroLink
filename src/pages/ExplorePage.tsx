import { AlertTriangle, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/shared/EmptyState';
import { ItemCard, type PublicExploreItem } from '../components/shared/ItemCard';
import { MatchRecommendationCard } from '../components/shared/MatchRecommendationCard';
import { SectionHeader } from '../components/shared/SectionHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useApp } from '../context/useApp';
import { GOODS_CATEGORIES } from '../types/anthrolink';
import { mapOfferToPublicItem, mapRequestToPublicItem } from '../utils/listingMapper';
import { findAllPotentialMatches } from '../utils/matching';

type TypeFilter = 'all' | 'request' | 'offer';

export function ExplorePage() {
  const {
    activeUserId,
    users,
    requests,
    offers,
    matches,
    proposeMatch: onCreateMatch,
  } = useApp();
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');

  const [manualTarget, setManualTarget] = useState<PublicExploreItem | null>(null);
  const [selectedOwnListingId, setSelectedOwnListingId] = useState('');
  const [manualQty, setManualQty] = useState('1');
  const [matchErrors, setMatchErrors] = useState<string[]>([]);

  const potentialMatches = useMemo(
    () =>
      findAllPotentialMatches(requests, offers, matches, {
        includeLowerCondition: true,
      }),
    [requests, offers, matches],
  );

  const allItems = useMemo(
    () => [
      ...requests.map((req) => mapRequestToPublicItem(req, matches, users)),
      ...offers.map((offer) => mapOfferToPublicItem(offer, matches, users)),
    ],
    [requests, offers, matches, users],
  );

  const availableRegions = useMemo(() => {
    const uniqueRegions = Array.from(new Set(allItems.map((item) => item.region)));
    return uniqueRegions.sort((a, b) => a.localeCompare(b));
  }, [allItems]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      const matchesType = typeFilter === 'all' || item.type === typeFilter;
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      const matchesRegion = regionFilter === 'all' || item.region === regionFilter;
      const matchesSearch =
        !q ||
        item.itemName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q);
      return matchesType && matchesCategory && matchesRegion && matchesSearch;
    });
  }, [allItems, typeFilter, categoryFilter, regionFilter, searchQuery]);

  const ownCounterpartOptions = useMemo(() => {
    if (!manualTarget) {
      return [];
    }
    if (manualTarget.type === 'request') {
      return offers
        .filter((o) => o.userId === activeUserId && o.status !== 'Fulfilled')
        .map((o) => ({ value: o.id, label: `${o.itemName} (${o.category}, ${o.quantity} unit)` }));
    }
    return requests
      .filter((r) => r.userId === activeUserId && r.status !== 'Fulfilled')
      .map((r) => ({ value: r.id, label: `${r.itemName} (${r.category}, ${r.quantity} unit)` }));
  }, [manualTarget, offers, requests, activeUserId]);

  const resetFilters = () => {
    setTypeFilter('all');
    setSearchQuery('');
    setCategoryFilter('all');
    setRegionFilter('all');
  };

  const openManualMatch = (item: PublicExploreItem) => {
    setManualTarget(item);
    setSelectedOwnListingId('');
    setManualQty('1');
    setMatchErrors([]);
  };

  const handleManualSubmit = () => {
    if (!manualTarget || !selectedOwnListingId) {
      setMatchErrors(['Pilih salah satu Request atau Offer milik Anda terlebih dahulu.']);
      return;
    }

    const requestId = manualTarget.type === 'request' ? manualTarget.id : selectedOwnListingId;
    const offerId = manualTarget.type === 'offer' ? manualTarget.id : selectedOwnListingId;
    const result = onCreateMatch(requestId, offerId, Number(manualQty));

    if (!result.ok) {
      setMatchErrors(result.errors);
      return;
    }

    setManualTarget(null);
    setMatchErrors([]);
    navigate(`/matches/${result.match.id}`);
  };

  const handleProposeFromRecommendation = (
    requestId: string,
    offerId: string,
    quantity: number,
    allowConditionOverride = false,
  ) => {
    const result = onCreateMatch(requestId, offerId, quantity, allowConditionOverride);
    if (!result.ok) {
      setMatchErrors(result.errors);
      return;
    }
    setMatchErrors([]);
    navigate(`/matches/${result.match.id}`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Explore Komunitas"
        subtitle="Temukan barang yang dibutuhkan atau ditawarkan oleh warga sekitar. Nomor kontak pribadi tetap terlindungi."
        action={
          <Link to="/create">
            <Button variant="primary" size="sm">
              + Buat Request / Offer
            </Button>
          </Link>
        }
      />

      {matchErrors.length > 0 && !manualTarget && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
            <ul className="list-disc pl-4">
              {matchErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            aria-label="Tutup pesan error"
            onClick={() => setMatchErrors([])}
            className="cursor-pointer text-red-700 hover:text-red-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Manual Match Panel */}
      {manualTarget && (
        <Card className="space-y-4 border-forest bg-sage/30">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-forest">
                Ajukan Match Manual — {manualTarget.itemName}
              </h2>
              <p className="text-xs text-muted">
                Target: {manualTarget.type === 'request' ? 'Request' : 'Offer'} oleh{' '}
                {manualTarget.userName} ({manualTarget.region})
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup panel Match Manual"
              onClick={() => setManualTarget(null)}
              className="cursor-pointer rounded-lg p-1 text-muted hover:bg-surface hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {matchErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900"
            >
              <ul className="list-disc pl-4">
                {matchErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {ownCounterpartOptions.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface p-4 text-sm text-muted">
              Anda belum memiliki {manualTarget.type === 'request' ? 'Offer' : 'Request'} aktif
              untuk dicocokkan.{' '}
              <Link
                to={`/create?mode=${manualTarget.type === 'request' ? 'offer' : 'request'}`}
                className="font-medium text-forest underline"
              >
                Buat {manualTarget.type === 'request' ? 'Offer' : 'Request'} sekarang
              </Link>
              .
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-[1fr_140px_auto] sm:items-end">
              <Select
                label={
                  manualTarget.type === 'request'
                    ? 'Pilih Offer Milik Anda'
                    : 'Pilih Request Milik Anda'
                }
                value={selectedOwnListingId}
                onChange={(e) => setSelectedOwnListingId(e.target.value)}
                options={[
                  { value: '', label: 'Pilih barang Anda...' },
                  ...ownCounterpartOptions,
                ]}
              />
              <Input
                label="Jumlah"
                type="number"
                min={1}
                step={1}
                value={manualQty}
                onChange={(e) => setManualQty(e.target.value)}
              />
              <Button type="button" variant="primary" onClick={handleManualSubmit}>
                Ajukan Match
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Filter & Search Bar */}
      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { value: 'all', label: `Semua (${allItems.length})` },
              { value: 'request', label: `Requests (${requests.length})` },
              { value: 'offer', label: `Offers (${offers.length})` },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.value}
              type="button"
              size="sm"
              variant={typeFilter === tab.value ? 'primary' : 'outline'}
              onClick={() => setTypeFilter(tab.value)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Cari Barang"
            placeholder="Nama barang, deskripsi, atau wilayah..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select
            label="Kategori"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Kategori' },
              ...GOODS_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
            ]}
          />
          <Select
            label="Wilayah"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Wilayah' },
              ...availableRegions.map((reg) => ({ value: reg, label: reg })),
            ]}
          />
        </div>
      </Card>

      {/* Listing Grid */}
      {allItems.length === 0 ? (
        <EmptyState
          title="Belum ada Request atau Offer"
          description="Jadilah yang pertama membuat Request atau Offer untuk komunitas Anda."
          action={
            <Link to="/create">
              <Button variant="primary" size="sm">
                Buat Request atau Offer
              </Button>
            </Link>
          }
        />
      ) : filteredListings.length === 0 ? (
        <EmptyState
          title="Tidak ada barang yang cocok dengan filter"
          description="Coba ubah kata kunci pencarian, reset filter, atau buat Request/Offer baru."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset Filter
              </Button>
              <Link to="/create">
                <Button variant="primary" size="sm">
                  Buat Baru
                </Button>
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((item) => {
            const isOwn = item.userId === activeUserId;
            const canMatch = !isOwn && item.status !== 'Fulfilled' && item.remainingQuantity > 0;
            const canEdit = isOwn && item.status !== 'Fulfilled';

            return (
              <ItemCard
                key={item.id}
                item={item}
                onEdit={
                  canEdit
                    ? () => navigate(`/create?mode=${item.type}&edit=${item.id}`)
                    : undefined
                }
                actionLabel={
                  canMatch ? (item.type === 'request' ? 'Bantu Penuhi' : 'Ajukan Match') : undefined
                }
                onAction={canMatch ? () => openManualMatch(item) : undefined}
              />
            );
          })}
        </div>
      )}

      {/* Rekomendasi Automatic Matching */}
      <section className="space-y-4 border-t border-border pt-6">
        <SectionHeader
          title="Rekomendasi Kecocokan Otomatis (Potential Matches)"
          subtitle="Rekomendasi sistem berdasarkan kategori, kompatibilitas barang, kondisi, wilayah, dan sisa kuantitas. Rekomendasi bukan persetujuan otomatis."
        />
        {potentialMatches.length === 0 ? (
          <EmptyState
            title="Belum ada rekomendasi kecocokan"
            description="Buat Request atau Offer baru untuk melihat rekomendasi kecocokan otomatis."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {potentialMatches.map((rec) => {
              const recipientName =
                users.find((u) => u.id === rec.request.userId)?.name ?? 'Warga AnthroLink';
              const donorName =
                users.find((u) => u.id === rec.offer.userId)?.name ?? 'Warga AnthroLink';

              return (
                <MatchRecommendationCard
                  key={`${rec.request.id}-${rec.offer.id}`}
                  recommendation={rec}
                  recipientName={recipientName}
                  donorName={donorName}
                  activeUserId={activeUserId}
                  onProposeMatch={(qty, allowOverride) =>
                    handleProposeFromRecommendation(
                      rec.request.id,
                      rec.offer.id,
                      qty,
                      allowOverride,
                    )
                  }
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
