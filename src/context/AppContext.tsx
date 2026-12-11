import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { ItemOffer, ItemRequest } from '../types/anthrolink';
import {
  createMatch,
  deriveOfferStatus,
  deriveRequestStatus,
  transitionMatchStatus,
  type CreateMatchResult,
  type MatchAction,
  type TransitionMatchResult,
} from '../utils/matchLifecycle';
import { clearAppStorage, loadAppState, saveAppState } from '../utils/storage';
import { appReducer } from './appReducer';
import { AppContext, type AppContextValue } from './useApp';

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, () => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const syncedRequests = useMemo(
    () =>
      state.requests.map((req) => ({
        ...req,
        status: deriveRequestStatus(req, state.matches),
      })),
    [state.requests, state.matches],
  );

  const syncedOffers = useMemo(
    () =>
      state.offers.map((offer) => ({
        ...offer,
        status: deriveOfferStatus(offer, state.matches),
      })),
    [state.offers, state.matches],
  );

  const activeUser = useMemo(
    () => state.users.find((u) => u.id === state.activeUserId) ?? state.users[0],
    [state.users, state.activeUserId],
  );

  const addRequest = (request: ItemRequest) => {
    dispatch({ type: 'ADD_REQUEST', payload: request });
  };

  const addOffer = (offer: ItemOffer) => {
    dispatch({ type: 'ADD_OFFER', payload: offer });
  };

  const proposeMatch = (
    requestId: string,
    offerId: string,
    quantity: number,
  ): CreateMatchResult => {
    const request = syncedRequests.find((r) => r.id === requestId);
    const offer = syncedOffers.find((o) => o.id === offerId);
    const result = createMatch({
      request,
      offer,
      quantity,
      actorUserId: state.activeUserId,
      existingMatches: state.matches,
    });

    if (result.ok) {
      dispatch({ type: 'ADD_MATCH', payload: result.match });
    }
    return result;
  };

  const transitionMatch = (
    matchId: string,
    action: MatchAction,
  ): TransitionMatchResult => {
    const target = state.matches.find((m) => m.id === matchId);
    if (!target) {
      return { ok: false, error: 'Match tidak ditemukan.' };
    }

    const result = transitionMatchStatus(target, action, state.activeUserId);
    if (result.ok) {
      dispatch({ type: 'UPDATE_MATCH', payload: result.match });
    }
    return result;
  };

  const switchUser = (userId: string) => {
    dispatch({ type: 'SWITCH_USER', payload: userId });
  };

  const resetDemo = (): boolean => {
    clearAppStorage();
    dispatch({ type: 'RESET_DEMO' });
    return true;
  };

  const value: AppContextValue = {
    users: state.users,
    requests: syncedRequests,
    offers: syncedOffers,
    matches: state.matches,
    activeUserId: state.activeUserId,
    activeUser,
    addRequest,
    addOffer,
    proposeMatch,
    transitionMatch,
    switchUser,
    resetDemo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
