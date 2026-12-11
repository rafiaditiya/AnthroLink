import { useState } from 'react';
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

export default function App() {
  const [requests, setRequests] = useState<ItemRequest[]>(SEED_REQUESTS);
  const [offers, setOffers] = useState<ItemOffer[]>(SEED_OFFERS);
  const [matches] = useState<Match[]>([]);

  const handleAddRequest = (newRequest: ItemRequest) => {
    setRequests((prev) => [newRequest, ...prev]);
  };

  const handleAddOffer = (newOffer: ItemOffer) => {
    setOffers((prev) => [newOffer, ...prev]);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage requests={requests} offers={offers} matches={matches} />} />
          <Route
            path="/explore"
            element={<ExplorePage requests={requests} offers={offers} matches={matches} />}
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
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/matches/:id" element={<MatchDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
