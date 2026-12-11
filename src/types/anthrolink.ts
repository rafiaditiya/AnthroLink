export const GOODS_CATEGORIES = [
  'Education',
  'Clothing',
  'Household',
  'Electronics',
  'Child Supplies',
  'Special Needs',
  'Others',
] as const;

export type GoodsCategory = (typeof GOODS_CATEGORIES)[number];

export const ITEM_CONDITIONS = ['New', 'Like New', 'Good', 'Fair'] as const;

export type ItemCondition = (typeof ITEM_CONDITIONS)[number];

export type ListingStatus = 'Open' | 'Partial' | 'Fulfilled';

export type MatchStatus =
  | 'Awaiting Confirmation'
  | 'Confirmed'
  | 'Handover'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled';

export type MatchLabel =
  | 'High Match'
  | 'Partial Match'
  | 'Alternative Match'
  | 'Lower-Condition Alternative';

export interface Match {
  id: string;
  requestId: string;
  offerId: string;
  recipientId: string;
  donorId: string;
  initiatedBy: string;
  quantity: number;
  status: MatchStatus;
  matchLabel: MatchLabel;
  completedByRecipient: boolean;
  completedByDonor: boolean;
  acceptedConditionOverride?: boolean;
  requestedMinimumCondition?: ItemCondition;
  offeredCondition?: ItemCondition;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  region: string;
  bio: string;
}

export interface ItemRequest {
  id: string;
  userId: string;
  itemName: string;
  category: GoodsCategory;
  quantity: number;
  conditionRequired: ItemCondition;
  description: string;
  region: string;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ItemOffer {
  id: string;
  userId: string;
  itemName: string;
  category: GoodsCategory;
  quantity: number;
  condition: ItemCondition;
  description: string;
  region: string;
  whatsappNumber: string;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}
