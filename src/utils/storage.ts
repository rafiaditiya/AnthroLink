import {
  ACTIVE_DEMO_USER_ID,
  SEED_OFFERS,
  SEED_REQUESTS,
  SEED_USERS,
} from '../data/seedData';
import type { ItemOffer, ItemRequest, Match, User } from '../types/anthrolink';

export const STORAGE_KEYS = {
  users: 'anthrolink_users',
  requests: 'anthrolink_requests',
  offers: 'anthrolink_offers',
  matches: 'anthrolink_matches',
  activeUser: 'anthrolink_active_user',
  schemaVersion: 'anthrolink_schema_version',
} as const;

export const CURRENT_SCHEMA_VERSION = '1';

export interface AppState {
  users: User[];
  requests: ItemRequest[];
  offers: ItemOffer[];
  matches: Match[];
  activeUserId: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function getInitialSeedState(): AppState {
  return {
    users: [...SEED_USERS],
    requests: [...SEED_REQUESTS],
    offers: [...SEED_OFFERS],
    matches: [],
    activeUserId: ACTIVE_DEMO_USER_ID,
  };
}

function safeParseArray<T>(raw: string | null): T[] | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

function isValidUserArray(items: User[] | null): items is User[] {
  return (
    Array.isArray(items) &&
    items.length > 0 &&
    items.every((u) => typeof u?.id === 'string' && typeof u?.name === 'string')
  );
}

function isValidRequestArray(items: ItemRequest[] | null): items is ItemRequest[] {
  return (
    Array.isArray(items) &&
    items.every(
      (r) =>
        typeof r?.id === 'string' &&
        typeof r?.userId === 'string' &&
        typeof r?.quantity === 'number' &&
        r.quantity > 0,
    )
  );
}

function isValidOfferArray(items: ItemOffer[] | null): items is ItemOffer[] {
  return (
    Array.isArray(items) &&
    items.every(
      (o) =>
        typeof o?.id === 'string' &&
        typeof o?.userId === 'string' &&
        typeof o?.quantity === 'number' &&
        o.quantity > 0,
    )
  );
}

function isValidMatchArray(items: Match[] | null): items is Match[] {
  return (
    Array.isArray(items) &&
    items.every(
      (m) =>
        typeof m?.id === 'string' &&
        typeof m?.requestId === 'string' &&
        typeof m?.offerId === 'string' &&
        typeof m?.quantity === 'number' &&
        m.quantity > 0,
    )
  );
}

export function loadAppState(storage: StorageLike | null = getDefaultStorage()): AppState {
  const seed = getInitialSeedState();
  if (!storage) {
    return seed;
  }

  try {
    const savedVersion = storage.getItem(STORAGE_KEYS.schemaVersion);
    if (savedVersion !== CURRENT_SCHEMA_VERSION) {
      return seed;
    }

    const parsedUsers = safeParseArray<User>(storage.getItem(STORAGE_KEYS.users));
    const parsedRequests = safeParseArray<ItemRequest>(storage.getItem(STORAGE_KEYS.requests));
    const parsedOffers = safeParseArray<ItemOffer>(storage.getItem(STORAGE_KEYS.offers));
    const parsedMatches = safeParseArray<Match>(storage.getItem(STORAGE_KEYS.matches));
    const savedActiveUser = storage.getItem(STORAGE_KEYS.activeUser);

    const users = isValidUserArray(parsedUsers) ? parsedUsers : seed.users;
    const requests = isValidRequestArray(parsedRequests) ? parsedRequests : seed.requests;
    const offers = isValidOfferArray(parsedOffers) ? parsedOffers : seed.offers;
    const matches = isValidMatchArray(parsedMatches) ? parsedMatches : seed.matches;

    const activeUserExists =
      typeof savedActiveUser === 'string' && users.some((u) => u.id === savedActiveUser);
    const activeUserId = activeUserExists ? savedActiveUser : seed.activeUserId;

    return {
      users,
      requests,
      offers,
      matches,
      activeUserId,
    };
  } catch {
    return seed;
  }
}

export function saveAppState(
  state: AppState,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(STORAGE_KEYS.schemaVersion, CURRENT_SCHEMA_VERSION);
    storage.setItem(STORAGE_KEYS.users, JSON.stringify(state.users));
    storage.setItem(STORAGE_KEYS.requests, JSON.stringify(state.requests));
    storage.setItem(STORAGE_KEYS.offers, JSON.stringify(state.offers));
    storage.setItem(STORAGE_KEYS.matches, JSON.stringify(state.matches));
    storage.setItem(STORAGE_KEYS.activeUser, state.activeUserId);
    return true;
  } catch {
    return false;
  }
}

export function clearAppStorage(
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }

  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      storage.removeItem(key);
    });
    return true;
  } catch {
    return false;
  }
}
