export type DemoCategory =
  | 'Education'
  | 'Clothing'
  | 'Household'
  | 'Electronics'
  | 'Child Supplies'
  | 'Special Needs'
  | 'Others';

export type DemoCondition = 'New' | 'Like New' | 'Good' | 'Fair';

export type DemoMatchStatus =
  | 'Awaiting Confirmation'
  | 'Confirmed'
  | 'Handover'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled';

export interface DemoUser {
  id: string;
  name: string;
  region: string;
  bio: string;
}

export interface DemoListing {
  id: string;
  type: 'request' | 'offer';
  userId: string;
  userName: string;
  itemName: string;
  category: DemoCategory;
  quantity: number;
  remainingQuantity: number;
  condition: DemoCondition;
  description: string;
  region: string;
  status: 'Open' | 'Partial' | 'Fulfilled';
  createdAt: string;
}

export interface DemoMatch {
  id: string;
  requestId: string;
  offerId: string;
  itemName: string;
  category: DemoCategory;
  quantity: number;
  recipientId: string;
  recipientName: string;
  donorId: string;
  donorName: string;
  region: string;
  status: DemoMatchStatus;
  matchLabel: 'High Match' | 'Partial Match' | 'Alternative Match';
  updatedAt: string;
}

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'U001',
    name: 'Andi',
    region: 'Jakarta Timur',
    bio: 'Warga aktif yang sering berbagi perlengkapan belajar dan kebutuhan rumah tangga.',
  },
  {
    id: 'U002',
    name: 'Siti',
    region: 'Jakarta Timur',
    bio: 'Relawan komunitas lokal yang membantu menyalurkan buku dan pakaian layak pakai.',
  },
  {
    id: 'U003',
    name: 'Budi',
    region: 'Jakarta Selatan',
    bio: 'Orang tua yang rutin mendonasikan perlengkapan anak dan elektronik fungsional.',
  },
];

export const DEMO_CATEGORIES: DemoCategory[] = [
  'Education',
  'Clothing',
  'Household',
  'Electronics',
  'Child Supplies',
  'Special Needs',
  'Others',
];

export const DEMO_REGIONS: string[] = ['Jakarta Timur', 'Jakarta Selatan', 'Jakarta Pusat'];

export const DEMO_LISTINGS: DemoListing[] = [
  {
    id: 'REQ-001',
    type: 'request',
    userId: 'U001',
    userName: 'Andi',
    itemName: 'Buku Tulis Sekolah',
    category: 'Education',
    quantity: 5,
    remainingQuantity: 2,
    condition: 'Good',
    description: 'Dibutuhkan untuk kegiatan belajar anak-anak di pos baca RT.',
    region: 'Jakarta Timur',
    status: 'Partial',
    createdAt: '2 hari lalu',
  },
  {
    id: 'OFF-001',
    type: 'offer',
    userId: 'U002',
    userName: 'Siti',
    itemName: 'Buku Tulis & Alat Tulis',
    category: 'Education',
    quantity: 3,
    remainingQuantity: 3,
    condition: 'New',
    description: 'Tersedia 3 paket buku tulis baru yang belum terpakai.',
    region: 'Jakarta Timur',
    status: 'Open',
    createdAt: '1 hari lalu',
  },
  {
    id: 'REQ-002',
    type: 'request',
    userId: 'U002',
    userName: 'Siti',
    itemName: 'Jaket Hangat Anak',
    category: 'Clothing',
    quantity: 2,
    remainingQuantity: 2,
    condition: 'Good',
    description: 'Untuk anak usia 7-9 tahun di lingkungan sekitar.',
    region: 'Jakarta Timur',
    status: 'Open',
    createdAt: '3 hari lalu',
  },
  {
    id: 'OFF-002',
    type: 'offer',
    userId: 'U003',
    userName: 'Budi',
    itemName: 'Blender Dapur',
    category: 'Household',
    quantity: 1,
    remainingQuantity: 1,
    condition: 'Like New',
    description: 'Berfungsi normal, lengkap dengan gelas plastik, jarang dipakai.',
    region: 'Jakarta Selatan',
    status: 'Open',
    createdAt: '4 hari lalu',
  },
  {
    id: 'OFF-003',
    type: 'offer',
    userId: 'U003',
    userName: 'Budi',
    itemName: 'Lampu Belajar LED',
    category: 'Electronics',
    quantity: 2,
    remainingQuantity: 2,
    condition: 'Good',
    description: 'Lampu meja belajar hemat energi, kabel dan saklar berfungsi baik.',
    region: 'Jakarta Selatan',
    status: 'Open',
    createdAt: '5 hari lalu',
  },
  {
    id: 'REQ-003',
    type: 'request',
    userId: 'U003',
    userName: 'Budi',
    itemName: 'Kereta Dorong Bayi (Stroller)',
    category: 'Child Supplies',
    quantity: 1,
    remainingQuantity: 1,
    condition: 'Good',
    description: 'Dibutuhkan untuk keluarga muda di lingkungan kami.',
    region: 'Jakarta Selatan',
    status: 'Open',
    createdAt: '1 minggu lalu',
  },
];

export const DEMO_MATCHES: DemoMatch[] = [
  {
    id: 'M-001',
    requestId: 'REQ-001',
    offerId: 'OFF-001',
    itemName: 'Buku Tulis Sekolah',
    category: 'Education',
    quantity: 3,
    recipientId: 'U001',
    recipientName: 'Andi',
    donorId: 'U002',
    donorName: 'Siti',
    region: 'Jakarta Timur',
    status: 'Awaiting Confirmation',
    matchLabel: 'Partial Match',
    updatedAt: 'Baru saja',
  },
  {
    id: 'M-002',
    requestId: 'REQ-002',
    offerId: 'OFF-004',
    itemName: 'Jaket Hangat Anak',
    category: 'Clothing',
    quantity: 2,
    recipientId: 'U002',
    recipientName: 'Siti',
    donorId: 'U003',
    donorName: 'Budi',
    region: 'Jakarta Timur',
    status: 'Confirmed',
    matchLabel: 'Alternative Match',
    updatedAt: '2 jam lalu',
  },
  {
    id: 'M-003',
    requestId: 'REQ-004',
    offerId: 'OFF-002',
    itemName: 'Blender Dapur',
    category: 'Household',
    quantity: 1,
    recipientId: 'U001',
    recipientName: 'Andi',
    donorId: 'U003',
    donorName: 'Budi',
    region: 'Jakarta Selatan',
    status: 'Handover',
    matchLabel: 'Alternative Match',
    updatedAt: 'Kemarin',
  },
  {
    id: 'M-004',
    requestId: 'REQ-005',
    offerId: 'OFF-003',
    itemName: 'Lampu Belajar LED',
    category: 'Electronics',
    quantity: 1,
    recipientId: 'U001',
    recipientName: 'Andi',
    donorId: 'U003',
    donorName: 'Budi',
    region: 'Jakarta Selatan',
    status: 'Completed',
    matchLabel: 'High Match',
    updatedAt: '3 hari lalu',
  },
  {
    id: 'M-005',
    requestId: 'REQ-006',
    offerId: 'OFF-005',
    itemName: 'Tas Sekolah',
    category: 'Education',
    quantity: 1,
    recipientId: 'U002',
    recipientName: 'Siti',
    donorId: 'U001',
    donorName: 'Andi',
    region: 'Jakarta Timur',
    status: 'Cancelled',
    matchLabel: 'High Match',
    updatedAt: '1 minggu lalu',
  },
];
