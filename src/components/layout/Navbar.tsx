import { HeartHandshake, User } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../../context/useApp';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/create', label: 'Create' },
  { to: '/activity', label: 'Activity' },
];

export function Navbar() {
  const { activeUser } = useApp();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-forest">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest text-white">
            <HeartHandshake className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <span className="text-lg font-bold tracking-tight">AnthroLink</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sage text-forest'
                    : 'text-muted hover:bg-cream hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/profile"
          aria-label={`Profile & Demo Account (${activeUser.name})`}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-sage px-2.5 py-1.5 text-xs font-medium text-forest transition-colors hover:bg-gold/30"
        >
          <User className="h-4 w-4" strokeWidth={1.75} />
          <span className="hidden sm:inline">{activeUser.name}</span>
        </Link>
      </div>
    </header>
  );
}
