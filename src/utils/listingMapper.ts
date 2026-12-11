import type { PublicExploreItem } from '../components/shared/ItemCard';
import { SEED_USERS } from '../data/seedData';
import type { ItemOffer, ItemRequest } from '../types/anthrolink';

function getUserName(userId: string): string {
  return SEED_USERS.find((u) => u.id === userId)?.name ?? 'Warga AnthroLink';
}

function formatDateLabel(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Baru saja';
  }
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function mapRequestToPublicItem(req: ItemRequest): PublicExploreItem {
  return {
    id: req.id,
    type: 'request',
    userId: req.userId,
    userName: getUserName(req.userId),
    itemName: req.itemName,
    category: req.category,
    quantity: req.quantity,
    remainingQuantity: Math.max(0, req.quantity - req.fulfilledQuantity),
    condition: req.conditionRequired,
    description: req.description,
    region: req.region,
    status: req.status,
    createdAtLabel: formatDateLabel(req.createdAt),
  };
}

export function mapOfferToPublicItem(offer: ItemOffer): PublicExploreItem {
  // Sengaja tidak menyertakan whatsappNumber demi privasi publik
  return {
    id: offer.id,
    type: 'offer',
    userId: offer.userId,
    userName: getUserName(offer.userId),
    itemName: offer.itemName,
    category: offer.category,
    quantity: offer.quantity,
    remainingQuantity: offer.quantity,
    condition: offer.condition,
    description: offer.description,
    region: offer.region,
    status: offer.status,
    createdAtLabel: formatDateLabel(offer.createdAt),
  };
}
