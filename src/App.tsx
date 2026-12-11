import { useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ACTIVE_DEMO_USER_ID, SEED_OFFERS, SEED_REQUESTS } from './data/seedData';
import { ActivityPage } from './pages/ActivityPage';
import { CreatePage } from './pages/CreatePage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { MatchDetailPage } from './pages/MatchDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import type { ItemOffer, ItemRequest, Match } from './types/anthrolink';
import {
  createMatch,
  deriveOfferStatus,
  deriveRequestStatus,
  transitionMatchStatus,
  type CreateMatchResult,
  type MatchAction,
  type TransitionMatchResult,
} from './utils/matchLifecycle';

export default function App() {
  const [requests, setRequests] = useState<ItemRequest[]>(SEED_REQUESTS);
  const [offers, setOffers] = useState<ItemOffer[]>(SEED_OFFERS);
  const [matches, setMatches] = useState<Match[]>([]);

  const syncedRequests = useMemo(
    () =>
      requests.map((req) => ({
        ...req,
        status: deriveRequestStatus(req, matches),
      })),
    [requests, matches],
  );

  const syncedOffers = useMemo(
    () =>
      offers.map((offer) => ({
        ...offer,
        status: deriveOfferStatus(offer, matches),
      })),
    [offers, matches],
  );

  const handleAddRequest = (newRequest: ItemRequest) => {
    setRequests((prev) => [newRequest, ...prev]);
  };

  const handleAddOffer = (newOffer: ItemOffer) => {
    setOffers((prev) => [newOffer, ...prev]);
  };

  const handleCreateMatch = (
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
      actorUserId: ACTIVE_DEMO_USER_ID,
      existingMatches: matches,
    });

    if (result.ok) {
      setMatches((prev) => [result.match, ...prev]);
    }
    return result;
  };

  const handleTransitionMatch = (
    matchId: string,
    action: MatchAction,
  ): TransitionMatchResult => {
    const target = matches.find((m) => m.id === matchId);
    if (!target) {
      return { ok: false, error: 'Match tidak ditemukan.' };
    }

    const result = transitionMatchStatus(target, action, ACTIVE_DEMO_USER_ID);
    if (result.ok) {
      setMatches((prev) =>
        prev.map((m) => (m.id === matchId ? result.match : m)),
      );
    }
    return result;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route
            path="/"
            element={
              <HomePage
                requests={syncedRequests}
                offers={syncedOffers}
                matches={matches}
              />
            }
          />
          <Route
            path="/explore"
            element={
              <ExplorePage
                activeUserId={ACTIVE_DEMO_USER_ID}
                requests={syncedRequests}
                offers={syncedOffers}
                matches={matches}
                onCreateMatch={handleCreateMatch}
              />
            }
          />
          <Route
            path="/create"
            element={
              <CreatePage
                activeUserId={ACTIVE_DEMO_USER_ID}
                onAddRequest={handleAddRequest}
                onAddOffer={handleAddOffer}
              />
            }
          />
          <Route
            path="/activity"
            element={
              <ActivityPage
                activeUserId={ACTIVE_DEMO_USER_ID}
                requests={syncedRequests}
                offers={syncedOffers}
                matches={matches}
              />
            }
          />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="/matches/:id"
            element={
              <MatchDetailPage
                activeUserId={ACTIVE_DEMO_USER_ID}
                requests={syncedRequests}
                offers={syncedOffers}
                matches={matches}
                onTransitionMatch={handleTransitionMatch}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
