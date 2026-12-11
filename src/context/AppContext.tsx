import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { ItemOffer, ItemRequest } from '../types/anthrolink';
import {
  validateAndBuildOfferEdit,
  validateAndBuildRequestEdit,
  type EditResult,
} from '../utils/listingEdit';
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
import type { OfferFormInput, RequestFormInput } from '../utils/validation';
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

  const updateRequest = (
    requestId: string,
    input: RequestFormInput,
  ): EditResult<ItemRequest> => {
    const existing = syncedRequests.find((r) => r.id === requestId);
    const result = validateAndBuildRequestEdit({
      existing,
      input,
      matches: state.matches,
      actorUserId: state.activeUserId,
    });
    if (result.ok) {
      dispatch({ type: 'UPDATE_REQUEST', payload: result.updated });
    }
    return result;
  };

  const addOffer = (offer: ItemOffer) => {
    dispatch({ type: 'ADD_OFFER', payload: offer });
  };

  const updateOffer = (
    offerId: string,
    input: OfferFormInput,
  ): EditResult<ItemOffer> => {
    const existing = syncedOffers.find((o) => o.id === offerId);
    const result = validateAndBuildOfferEdit({
      existing,
      input,
      matches: state.matches,
      actorUserId: state.activeUserId,
    });
    if (result.ok) {
      dispatch({ type: 'UPDATE_OFFER', payload: result.updated });
    }
    return result;
  };

  const proposeMatch = (
    requestId: string,
    offerId: string,
    quantity: number,
    allowConditionOverride = false,
  ): CreateMatchResult => {
    const request = syncedRequests.find((r) => r.id === requestId);
    const offer = syncedOffers.find((o) => o.id === offerId);
    const result = createMatch({
      request,
      offer,
      quantity,
      actorUserId: state.activeUserId,
      existingMatches: state.matches,
      allowConditionOverride,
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
    updateRequest,
    addOffer,
    updateOffer,
    proposeMatch,
    transitionMatch,
    switchUser,
    resetDemo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
