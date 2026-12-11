import { Outlet } from 'react-router-dom';
import { MobileBottomNav } from './MobileBottomNav';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        <Outlet />
      </main>
      <MobileBottomNav />
    </div>
  );
}
