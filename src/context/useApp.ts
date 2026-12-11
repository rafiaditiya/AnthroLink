import { createContext, useContext } from 'react';
import type { ItemOffer, ItemRequest, Match, User } from '../types/anthrolink';
import type {
  CreateMatchResult,
  MatchAction,
  TransitionMatchResult,
} from '../utils/matchLifecycle';

export interface AppContextValue {
  users: User[];
  requests: ItemRequest[];
  offers: ItemOffer[];
  matches: Match[];
  activeUserId: string;
  activeUser: User;
  addRequest: (request: ItemRequest) => void;
  addOffer: (offer: ItemOffer) => void;
  proposeMatch: (requestId: string, offerId: string, quantity: number) => CreateMatchResult;
  transitionMatch: (matchId: string, action: MatchAction) => TransitionMatchResult;
  switchUser: (userId: string) => void;
  resetDemo: () => boolean;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
