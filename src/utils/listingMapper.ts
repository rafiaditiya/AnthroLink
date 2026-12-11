import type { PublicExploreItem } from '../components/shared/ItemCard';
import { SEED_USERS } from '../data/seedData';
import type { ItemOffer, ItemRequest, Match, User } from '../types/anthrolink';
import { getOfferQuantityBreakdown, getRequestQuantityBreakdown } from './matching';

function getUserName(userId: string, users: User[] = SEED_USERS): string {
  return users.find((u) => u.id === userId)?.name ?? 'Warga AnthroLink';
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

export function mapRequestToPublicItem(
  req: ItemRequest,
  matches: Match[] = [],
  users: User[] = SEED_USERS,
): PublicExploreItem {
  const remainingQuantity = getRequestQuantityBreakdown(
    req,
    matches,
  ).availableOrRemainingQuantity;

  return {
    id: req.id,
    type: 'request',
    userId: req.userId,
    userName: getUserName(req.userId, users),
    itemName: req.itemName,
    category: req.category,
    quantity: req.quantity,
    remainingQuantity,
    condition: req.conditionRequired,
    description: req.description,
    region: req.region,
    status: req.status,
    createdAtLabel: formatDateLabel(req.createdAt),
  };
}

export function mapOfferToPublicItem(
  offer: ItemOffer,
  matches: Match[] = [],
  users: User[] = SEED_USERS,
): PublicExploreItem {
  const availableQuantity = getOfferQuantityBreakdown(
    offer,
    matches,
  ).availableOrRemainingQuantity;

  // Sengaja tidak menyertakan whatsappNumber demi privasi publik
  return {
    id: offer.id,
    type: 'offer',
    userId: offer.userId,
    userName: getUserName(offer.userId, users),
    itemName: offer.itemName,
    category: offer.category,
    quantity: offer.quantity,
    remainingQuantity: availableQuantity,
    condition: offer.condition,
    description: offer.description,
    region: offer.region,
    status: offer.status,
    createdAtLabel: formatDateLabel(offer.createdAt),
  };
}
