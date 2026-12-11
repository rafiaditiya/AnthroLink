import type { ItemOffer, ItemRequest, Match } from '../types/anthrolink';
import { getInitialSeedState, type AppState } from '../utils/storage';

export type AppAction =
  | { type: 'ADD_REQUEST'; payload: ItemRequest }
  | { type: 'UPDATE_REQUEST'; payload: ItemRequest }
  | { type: 'ADD_OFFER'; payload: ItemOffer }
  | { type: 'UPDATE_OFFER'; payload: ItemOffer }
  | { type: 'ADD_MATCH'; payload: Match }
  | { type: 'UPDATE_MATCH'; payload: Match }
  | { type: 'SWITCH_USER'; payload: string }
  | { type: 'RESET_DEMO' };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_REQUEST': {
      if (state.requests.some((r) => r.id === action.payload.id)) {
        return state;
      }
      return {
        ...state,
        requests: [action.payload, ...state.requests],
      };
    }

    case 'UPDATE_REQUEST': {
      return {
        ...state,
        requests: state.requests.map((r) =>
          r.id === action.payload.id && r.userId === action.payload.userId
            ? action.payload
            : r,
        ),
      };
    }

    case 'ADD_OFFER': {
      if (state.offers.some((o) => o.id === action.payload.id)) {
        return state;
      }
      return {
        ...state,
        offers: [action.payload, ...state.offers],
      };
    }

    case 'UPDATE_OFFER': {
      return {
        ...state,
        offers: state.offers.map((o) =>
          o.id === action.payload.id && o.userId === action.payload.userId
            ? action.payload
            : o,
        ),
      };
    }

    case 'ADD_MATCH': {
      if (state.matches.some((m) => m.id === action.payload.id)) {
        return state;
      }
      return {
        ...state,
        matches: [action.payload, ...state.matches],
      };
    }

    case 'UPDATE_MATCH': {
      return {
        ...state,
        matches: state.matches.map((m) =>
          m.id === action.payload.id ? action.payload : m,
        ),
      };
    }

    case 'SWITCH_USER': {
      const userExists = state.users.some((u) => u.id === action.payload);
      if (!userExists || state.activeUserId === action.payload) {
        return state;
      }
      return {
        ...state,
        activeUserId: action.payload,
      };
    }

    case 'RESET_DEMO': {
      return getInitialSeedState();
    }
  }
}
