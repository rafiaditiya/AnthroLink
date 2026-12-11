import { AlertTriangle, ArrowLeft, CheckCircle2, Gift, HandHeart } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SectionHeader } from '../components/shared/SectionHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { useApp } from '../context/useApp';
import {
  GOODS_CATEGORIES,
  ITEM_CONDITIONS,
  type GoodsCategory,
  type ItemCondition,
  type ItemOffer,
  type ItemRequest,
} from '../types/anthrolink';
import {
  normalizeText,
  normalizeWhatsAppNumber,
  validateOfferForm,
  validateRequestForm,
  type FormFieldErrors,
  type OfferFormInput,
  type RequestFormInput,
} from '../utils/validation';

type CreateMode = 'request' | 'offer';

const INITIAL_REQUEST_FORM: RequestFormInput = {
  itemName: '',
  category: '',
  quantity: '1',
  conditionRequired: '',
  description: '',
  region: '',
};

const INITIAL_OFFER_FORM: OfferFormInput = {
  itemName: '',
  category: '',
  quantity: '1',
  condition: '',
  description: '',
  region: '',
  whatsappNumber: '',
};

const REGION_SUGGESTIONS = [
  'Jakarta Timur',
  'Jakarta Selatan',
  'Jakarta Pusat',
  'Jakarta Barat',
  'Jakarta Utara',
  'Bandung',
  'Bekasi',
  'Depok',
];

function generateId(prefix: 'REQ' | 'OFF'): string {
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${Date.now().toString().slice(-4)}${randomSuffix}`;
}

export function CreatePage() {
  const {
    activeUserId,
    requests,
    offers,
    addRequest,
    updateRequest,
    addOffer,
    updateOffer,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('mode');
  const editId = searchParams.get('edit');

  const editingRequest =
    editId && initialParam === 'request'
      ? requests.find((r) => r.id === editId)
      : undefined;
  const editingOffer =
    editId && initialParam === 'offer'
      ? offers.find((o) => o.id === editId)
      : undefined;
  const isEditMode = Boolean(editId);

  const [selectedMode, setSelectedMode] = useState<CreateMode | null>(
    initialParam === 'request' || initialParam === 'offer' ? initialParam : null,
  );

  const [requestForm, setRequestForm] = useState<RequestFormInput>(() =>
    editingRequest && editingRequest.userId === activeUserId
      ? {
          itemName: editingRequest.itemName,
          category: editingRequest.category,
          quantity: String(editingRequest.quantity),
          conditionRequired: editingRequest.conditionRequired,
          description: editingRequest.description,
          region: editingRequest.region,
        }
      : INITIAL_REQUEST_FORM,
  );
  const [requestErrors, setRequestErrors] = useState<FormFieldErrors<RequestFormInput>>({});

  const [offerForm, setOfferForm] = useState<OfferFormInput>(() =>
    editingOffer && editingOffer.userId === activeUserId
      ? {
          itemName: editingOffer.itemName,
          category: editingOffer.category,
          quantity: String(editingOffer.quantity),
          condition: editingOffer.condition,
          description: editingOffer.description,
          region: editingOffer.region,
          whatsappNumber: editingOffer.whatsappNumber,
        }
      : INITIAL_OFFER_FORM,
  );
  const [offerErrors, setOfferErrors] = useState<FormFieldErrors<OfferFormInput>>({});

  const [editGlobalErrors, setEditGlobalErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSelectMode = (mode: CreateMode) => {
    setSelectedMode(mode);
    setSearchParams({ mode });
    setSuccessMessage(null);
    setEditGlobalErrors([]);
  };

  const handleBackToChoice = () => {
    if (isEditMode) {
      navigate('/explore');
      return;
    }
    setSelectedMode(null);
    setSearchParams({});
    setSuccessMessage(null);
    setRequestErrors({});
    setOfferErrors({});
    setEditGlobalErrors([]);
  };

  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setEditGlobalErrors([]);
    const errors = validateRequestForm(requestForm);
    setRequestErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (isEditMode && editingRequest) {
      const editRes = updateRequest(editingRequest.id, requestForm);
      if (!editRes.ok) {
        setEditGlobalErrors(editRes.errors);
        return;
      }
      setSuccessMessage(`Perubahan Request "${editRes.updated.itemName}" berhasil disimpan.`);
      return;
    }

    const now = new Date().toISOString();
    const newRequest: ItemRequest = {
      id: generateId('REQ'),
      userId: activeUserId,
      itemName: normalizeText(requestForm.itemName),
      category: requestForm.category as GoodsCategory,
      quantity: Number(requestForm.quantity.trim()),
      conditionRequired: requestForm.conditionRequired as ItemCondition,
      description: normalizeText(requestForm.description),
      region: normalizeText(requestForm.region),
      status: 'Open',
      createdAt: now,
      updatedAt: now,
    };

    addRequest(newRequest);
    setRequestForm(INITIAL_REQUEST_FORM);
    setRequestErrors({});
    setSuccessMessage(`Request "${newRequest.itemName}" berhasil dibuat dan tampil di Explore.`);
  };

  const handleOfferSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setEditGlobalErrors([]);
    const errors = validateOfferForm(offerForm);
    setOfferErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (isEditMode && editingOffer) {
      const editRes = updateOffer(editingOffer.id, offerForm);
      if (!editRes.ok) {
        setEditGlobalErrors(editRes.errors);
        return;
      }
      setSuccessMessage(`Perubahan Offer "${editRes.updated.itemName}" berhasil disimpan.`);
      return;
    }

    const now = new Date().toISOString();
    const newOffer: ItemOffer = {
      id: generateId('OFF'),
      userId: activeUserId,
      itemName: normalizeText(offerForm.itemName),
      category: offerForm.category as GoodsCategory,
      quantity: Number(offerForm.quantity.trim()),
      condition: offerForm.condition as ItemCondition,
      description: normalizeText(offerForm.description),
      region: normalizeText(offerForm.region),
      whatsappNumber: normalizeWhatsAppNumber(offerForm.whatsappNumber),
      status: 'Open',
      createdAt: now,
      updatedAt: now,
    };

    addOffer(newOffer);
    setOfferForm(INITIAL_OFFER_FORM);
    setOfferErrors({});
    setSuccessMessage(`Offer "${newOffer.itemName}" berhasil dibuat dan tampil di Explore.`);
  };

  const activeProhibitedError =
    selectedMode === 'request' ? requestErrors.prohibited : offerErrors.prohibited;

  const unauthorizedEdit =
    isEditMode &&
    ((initialParam === 'request' &&
      (!editingRequest || editingRequest.userId !== activeUserId)) ||
      (initialParam === 'offer' && (!editingOffer || editingOffer.userId !== activeUserId)));

  return (
    <div className="space-y-6">
      <SectionHeader
        title={isEditMode ? 'Edit Aktivitas' : 'Buat Aktivitas Baru'}
        subtitle="Satu akun dapat meminta maupun memberi barang secara sukarela tanpa transaksi finansial."
      />

      {unauthorizedEdit ? (
        <Card className="space-y-3 border-red-300 bg-red-50">
          <p className="text-sm font-medium text-red-900">
            Anda tidak memiliki izin untuk mengedit listing ini atau listing tidak ditemukan.
          </p>
          <Link to="/explore">
            <Button variant="outline" size="sm">
              Kembali ke Explore
            </Button>
          </Link>
        </Card>
      ) : !selectedMode ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleSelectMode('request')}
            className="cursor-pointer rounded-xl border border-border bg-surface p-6 text-left shadow-sm transition-colors hover:border-forest hover:bg-sage/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
          >
            <div className="flex items-center gap-3 text-forest">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sage">
                <HandHeart className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h2 className="text-lg font-semibold">Request an Item</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Ajukan kebutuhan barang layak pakai untuk Anda atau komunitas sekitar.
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleSelectMode('offer')}
            className="cursor-pointer rounded-xl border border-border bg-surface p-6 text-left shadow-sm transition-colors hover:border-forest hover:bg-sage/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
          >
            <div className="flex items-center gap-3 text-forest">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold/40">
                <Gift className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h2 className="text-lg font-semibold">Give an Item</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Bagikan barang layak pakai yang sudah tidak digunakan secara sukarela.
            </p>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={handleBackToChoice}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-forest hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />{' '}
            {isEditMode ? 'Batal & kembali ke Explore' : 'Kembali ke pilihan Request / Give'}
          </button>

          {successMessage && (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-900 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" />
                <span>{successMessage}</span>
              </div>
              <Link to="/explore">
                <Button variant="primary" size="sm">
                  Lihat di Explore
                </Button>
              </Link>
            </div>
          )}

          {(activeProhibitedError || editGlobalErrors.length > 0) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
              <div className="space-y-1">
                {activeProhibitedError && <p>{activeProhibitedError}</p>}
                {editGlobalErrors.map((err) => (
                  <p key={err}>{err}</p>
                ))}
              </div>
            </div>
          )}

          <Card>
            {selectedMode === 'request' ? (
              <form onSubmit={handleRequestSubmit} noValidate className="space-y-4">
                <h2 className="text-lg font-semibold text-forest">
                  {isEditMode ? 'Edit Request Barang' : 'Form Request Barang'}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nama Barang"
                    placeholder="Misal: Buku Tulis Sekolah"
                    value={requestForm.itemName}
                    error={requestErrors.itemName}
                    onChange={(e) =>
                      setRequestForm((prev) => ({ ...prev, itemName: e.target.value }))
                    }
                  />
                  <Select
                    label="Kategori"
                    value={requestForm.category}
                    error={requestErrors.category}
                    onChange={(e) =>
                      setRequestForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    options={[
                      { value: '', label: 'Pilih Kategori' },
                      ...GOODS_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
                    ]}
                  />
                  <Input
                    label="Kuantitas"
                    type="number"
                    min={1}
                    step={1}
                    value={requestForm.quantity}
                    error={requestErrors.quantity}
                    onChange={(e) =>
                      setRequestForm((prev) => ({ ...prev, quantity: e.target.value }))
                    }
                  />
                  <Select
                    label="Kondisi Minimum"
                    value={requestForm.conditionRequired}
                    error={requestErrors.conditionRequired}
                    onChange={(e) =>
                      setRequestForm((prev) => ({ ...prev, conditionRequired: e.target.value }))
                    }
                    options={[
                      { value: '', label: 'Pilih Kondisi Minimum' },
                      ...ITEM_CONDITIONS.map((cond) => ({ value: cond, label: cond })),
                    ]}
                  />
                </div>

                <Input
                  label="Wilayah"
                  list="anthrolink-regions"
                  placeholder="Misal: Jakarta Timur, Bandung, Surabaya"
                  value={requestForm.region}
                  error={requestErrors.region}
                  onChange={(e) => setRequestForm((prev) => ({ ...prev, region: e.target.value }))}
                />

                <Textarea
                  label="Deskripsi Kebutuhan"
                  rows={3}
                  placeholder="Jelaskan kebutuhan barang secara jujur dan jelas."
                  value={requestForm.description}
                  error={requestErrors.description}
                  onChange={(e) =>
                    setRequestForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                />

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  {isEditMode && (
                    <Button type="button" variant="outline" onClick={handleBackToChoice}>
                      Batal
                    </Button>
                  )}
                  <Button type="submit" variant="primary">
                    {isEditMode ? 'Simpan Perubahan' : 'Kirim Request'}
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleOfferSubmit} noValidate className="space-y-4">
                <h2 className="text-lg font-semibold text-forest">
                  {isEditMode ? 'Edit Offer Barang' : 'Form Offer Barang'}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nama Barang"
                    placeholder="Misal: Jaket Hangat Anak"
                    value={offerForm.itemName}
                    error={offerErrors.itemName}
                    onChange={(e) =>
                      setOfferForm((prev) => ({ ...prev, itemName: e.target.value }))
                    }
                  />
                  <Select
                    label="Kategori"
                    value={offerForm.category}
                    error={offerErrors.category}
                    onChange={(e) =>
                      setOfferForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    options={[
                      { value: '', label: 'Pilih Kategori' },
                      ...GOODS_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
                    ]}
                  />
                  <Input
                    label="Kuantitas"
                    type="number"
                    min={1}
                    step={1}
                    value={offerForm.quantity}
                    error={offerErrors.quantity}
                    onChange={(e) =>
                      setOfferForm((prev) => ({ ...prev, quantity: e.target.value }))
                    }
                  />
                  <Select
                    label="Kondisi Barang"
                    value={offerForm.condition}
                    error={offerErrors.condition}
                    onChange={(e) =>
                      setOfferForm((prev) => ({ ...prev, condition: e.target.value }))
                    }
                    options={[
                      { value: '', label: 'Pilih Kondisi Barang' },
                      ...ITEM_CONDITIONS.map((cond) => ({ value: cond, label: cond })),
                    ]}
                  />
                  <Input
                    label="Wilayah"
                    list="anthrolink-regions"
                    placeholder="Misal: Jakarta Selatan, Depok"
                    value={offerForm.region}
                    error={offerErrors.region}
                    onChange={(e) =>
                      setOfferForm((prev) => ({ ...prev, region: e.target.value }))
                    }
                  />
                  <Input
                    label="Nomor WhatsApp (Privat)"
                    placeholder="081234567890 atau +6281234567890"
                    value={offerForm.whatsappNumber}
                    error={offerErrors.whatsappNumber}
                    onChange={(e) =>
                      setOfferForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                    }
                  />
                </div>

                <Textarea
                  label="Deskripsi Kondisi Barang"
                  rows={3}
                  placeholder="Jelaskan kondisi barang secara jujur dan layak pakai."
                  value={offerForm.description}
                  error={offerErrors.description}
                  onChange={(e) =>
                    setOfferForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-muted">
                    Nomor WhatsApp bersifat privat dan tidak akan ditampilkan di Explore.
                  </p>
                  <div className="flex gap-2">
                    {isEditMode && (
                      <Button type="button" variant="outline" onClick={handleBackToChoice}>
                        Batal
                      </Button>
                    )}
                    <Button type="submit" variant="gold">
                      {isEditMode ? 'Simpan Perubahan' : 'Kirim Offer'}
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </Card>

          <datalist id="anthrolink-regions">
            {REGION_SUGGESTIONS.map((region) => (
              <option key={region} value={region} />
            ))}
          </datalist>
        </div>
      )}
    </div>
  );
}
