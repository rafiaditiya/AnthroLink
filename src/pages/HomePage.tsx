import { ArrowRight, HandHeart, SearchCheck, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ItemCard } from '../components/shared/ItemCard';
import { SectionHeader } from '../components/shared/SectionHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import type { ItemOffer, ItemRequest, Match } from '../types/anthrolink';
import { mapOfferToPublicItem, mapRequestToPublicItem } from '../utils/listingMapper';

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Buat Request atau Offer',
    description:
      'Ajukan barang yang dibutuhkan atau tawarkan barang layak pakai tanpa biaya apa pun.',
    icon: HandHeart,
  },
  {
    step: '2',
    title: 'Temukan Kecocokan',
    description:
      'Sistem merekomendasikan kecocokan terbaik atau Anda dapat memilih langsung melalui Explore.',
    icon: SearchCheck,
  },
  {
    step: '3',
    title: 'Konfirmasi & Serah Terima',
    description:
      'Kedua pihak menyetujui Match, berkoordinasi via WhatsApp, lalu menyelesaikan serah terima.',
    icon: Sparkles,
  },
];

interface HomePageProps {
  requests: ItemRequest[];
  offers: ItemOffer[];
  matches: Match[];
}

export function HomePage({ requests, offers, matches }: HomePageProps) {
  const navigate = useNavigate();
  const featuredListings = [
    ...requests.slice(0, 2).map((req) => mapRequestToPublicItem(req, matches)),
    ...offers.slice(0, 1).map((offer) => mapOfferToPublicItem(offer, matches)),
  ];

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <Card className="bg-sage/60">
        <div className="space-y-4">
          <Badge>Community Giving Platform • Prototype Demo</Badge>
          <h1 className="text-3xl font-bold leading-tight text-forest sm:text-4xl">
            Connecting Humanity Through Kindness
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted">
            AnthroLink menghubungkan warga yang membutuhkan barang dengan mereka yang memiliki
            barang layak pakai untuk diberikan secara sukarela. Bukan marketplace, murni solidaritas
            komunitas.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/create?mode=request">
              <Button variant="primary">Request an Item</Button>
            </Link>
            <Link to="/create?mode=offer">
              <Button variant="gold">Give an Item</Button>
            </Link>
            <Link to="/explore">
              <Button variant="outline">
                Jelajahi Barang <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Ringkasan Demo */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Request Aktif (Demo)
          </p>
          <p className="mt-1 text-2xl font-bold text-forest">{requests.length} Permintaan</p>
        </Card>
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Offer Tersedia (Demo)
          </p>
          <p className="mt-1 text-2xl font-bold text-forest">{offers.length} Penawaran</p>
        </Card>
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Prinsip Platform
          </p>
          <p className="mt-1 text-lg font-semibold text-ink">100% Sukarela, Tanpa Biaya</p>
        </Card>
      </section>

      {/* Featured Community Listings */}
      <section className="space-y-4">
        <SectionHeader
          title="Sorotan Komunitas"
          subtitle="Contoh Request dan Offer yang sedang aktif di lingkungan sekitar."
          action={
            <Link to="/explore">
              <Button variant="outline" size="sm">
                Lihat Semua
              </Button>
            </Link>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredListings.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              actionLabel="Lihat di Explore"
              onAction={() => navigate('/explore')}
            />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-4">
        <SectionHeader
          title="Cara Kerja AnthroLink"
          subtitle="Tiga langkah sederhana untuk saling membantu."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map(({ step, title, description, icon: Icon }) => (
            <Card key={step} className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage text-forest">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Langkah {step}
                </span>
              </div>
              <h3 className="text-base font-semibold text-ink">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
