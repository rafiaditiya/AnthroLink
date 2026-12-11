import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/shared/EmptyState';
import { ItemCard } from '../components/shared/ItemCard';
import { SectionHeader } from '../components/shared/SectionHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import {
  GOODS_CATEGORIES,
  type ItemOffer,
  type ItemRequest,
} from '../types/anthrolink';
import { mapOfferToPublicItem, mapRequestToPublicItem } from '../utils/listingMapper';

type TypeFilter = 'all' | 'request' | 'offer';

interface ExplorePageProps {
  requests: ItemRequest[];
  offers: ItemOffer[];
}

export function ExplorePage({ requests, offers }: ExplorePageProps) {
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');

  const allItems = useMemo(
    () => [
      ...requests.map(mapRequestToPublicItem),
      ...offers.map(mapOfferToPublicItem),
    ],
    [requests, offers],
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

  const resetFilters = () => {
    setTypeFilter('all');
    setSearchQuery('');
    setCategoryFilter('all');
    setRegionFilter('all');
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
          {filteredListings.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              actionLabel={item.type === 'request' ? 'Bantu Penuhi' : 'Ajukan Match'}
              onAction={() => navigate('/matches/M-001')}
            />
          ))}
        </div>
      )}
    </div>
  );
}
