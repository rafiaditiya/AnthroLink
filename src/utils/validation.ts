import {
  GOODS_CATEGORIES,
  ITEM_CONDITIONS,
  type GoodsCategory,
  type ItemCondition,
} from '../types/anthrolink';

export interface RequestFormInput {
  itemName: string;
  category: string;
  quantity: string;
  conditionRequired: string;
  description: string;
  region: string;
}

export interface OfferFormInput {
  itemName: string;
  category: string;
  quantity: string;
  condition: string;
  description: string;
  region: string;
  whatsappNumber: string;
}

export type FormFieldErrors<T> = Partial<Record<keyof T, string>> & {
  prohibited?: string;
};

// Daftar kata kunci sederhana untuk validasi prototype barang terlarang.
// Catatan: Ini bukan sistem moderasi otomatis yang menyeluruh.
const PROHIBITED_KEYWORDS = [
  'senjata',
  'pistol',
  'senpi',
  'sajam',
  'narkotika',
  'narkoba',
  'ganja',
  'sabu',
  'bahan berbahaya',
  'peledak',
  'obat resep',
  'obat keras',
  'barang ilegal',
  'ilegal',
  'curian',
  'tanpa izin',
];

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeWhatsAppNumber(input: string): string {
  const cleaned = input.trim().replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('+62')) {
    return `62${cleaned.slice(3)}`;
  }
  if (cleaned.startsWith('08')) {
    return `62${cleaned.slice(1)}`;
  }
  return cleaned.replace(/^\+/, '');
}

export function isValidIndonesianWhatsApp(input: string): boolean {
  const normalized = normalizeWhatsAppNumber(input);
  return /^628\d{7,12}$/.test(normalized);
}

export function checkProhibitedItem(itemName: string, description: string): string | null {
  const combined = `${itemName} ${description}`.toLowerCase();
  const matched = PROHIBITED_KEYWORDS.find((keyword) => combined.includes(keyword));
  if (!matched) {
    return null;
  }

  return 'Barang yang berkaitan dengan senjata, narkotika, bahan berbahaya, obat resep, barang ilegal, atau kepemilikan tidak jelas tidak diperbolehkan di AnthroLink.';
}

function isValidCategory(value: string): value is GoodsCategory {
  return (GOODS_CATEGORIES as readonly string[]).includes(value);
}

function isValidCondition(value: string): value is ItemCondition {
  return (ITEM_CONDITIONS as readonly string[]).includes(value);
}

function validatePositiveInteger(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Kuantitas wajib diisi.';
  }
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return 'Kuantitas harus berupa bilangan bulat lebih dari 0.';
  }
  return undefined;
}

export function validateRequestForm(input: RequestFormInput): FormFieldErrors<RequestFormInput> {
  const errors: FormFieldErrors<RequestFormInput> = {};

  const itemName = normalizeText(input.itemName);
  const description = normalizeText(input.description);
  const region = normalizeText(input.region);

  if (!itemName) {
    errors.itemName = 'Nama barang wajib diisi.';
  }
  if (!isValidCategory(input.category)) {
    errors.category = 'Pilih kategori barang.';
  }
  const qtyError = validatePositiveInteger(input.quantity);
  if (qtyError) {
    errors.quantity = qtyError;
  }
  if (!isValidCondition(input.conditionRequired)) {
    errors.conditionRequired = 'Pilih kondisi minimum yang dibutuhkan.';
  }
  if (!description) {
    errors.description = 'Deskripsi kebutuhan barang wajib diisi.';
  }
  if (!region) {
    errors.region = 'Wilayah wajib diisi.';
  }

  const prohibitedError = checkProhibitedItem(itemName, description);
  if (prohibitedError) {
    errors.prohibited = prohibitedError;
  }

  return errors;
}

export function validateOfferForm(input: OfferFormInput): FormFieldErrors<OfferFormInput> {
  const errors: FormFieldErrors<OfferFormInput> = {};

  const itemName = normalizeText(input.itemName);
  const description = normalizeText(input.description);
  const region = normalizeText(input.region);
  const whatsapp = input.whatsappNumber.trim();

  if (!itemName) {
    errors.itemName = 'Nama barang wajib diisi.';
  }
  if (!isValidCategory(input.category)) {
    errors.category = 'Pilih kategori barang.';
  }
  const qtyError = validatePositiveInteger(input.quantity);
  if (qtyError) {
    errors.quantity = qtyError;
  }
  if (!isValidCondition(input.condition)) {
    errors.condition = 'Pilih kondisi barang yang ditawarkan.';
  }
  if (!description) {
    errors.description = 'Deskripsi kondisi barang wajib diisi.';
  }
  if (!region) {
    errors.region = 'Wilayah wajib diisi.';
  }
  if (!whatsapp) {
    errors.whatsappNumber = 'Nomor WhatsApp wajib diisi untuk koordinasi penyerahan.';
  } else if (!isValidIndonesianWhatsApp(whatsapp)) {
    errors.whatsappNumber =
      'Gunakan format nomor Indonesia yang valid (contoh: 081234567890, 6281234567890, atau +6281234567890).';
  }

  const prohibitedError = checkProhibitedItem(itemName, description);
  if (prohibitedError) {
    errors.prohibited = prohibitedError;
  }

  return errors;
}
