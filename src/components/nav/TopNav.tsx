import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

function NavLink({ to, active, children }: { to: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className={`text-xs uppercase tracking-[0.2em] font-mono transition ${
        active ? 'text-ink underline decoration-ink underline-offset-4' : 'text-ink-muted hover:text-ink'
      }`}
    >
      {children}
    </Link>
  );
}

export function TopNav() {
  const location = useLocation();
  const pathname = location.pathname;
  const onWorldMap = pathname.startsWith('/journey');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(localStorage.getItem('travel-gallery-admin-authenticated') === 'true');
  }, [pathname]);

  return (
    <header className="bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">

        {/* Left: Me@ always, World Map when on that section */}
        <nav className="flex gap-8">
          <NavLink to="/" active={pathname === '/'}>Me@</NavLink>
          {onWorldMap && (
            <NavLink to="/journey" active={true}>World Map</NavLink>
          )}
        </nav>

        {/* Right: World Map when not on that section, Admin only for authenticated */}
        <nav className="flex gap-8">
          {!onWorldMap && (
            <NavLink to="/journey" active={false}>World Map</NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" active={pathname === '/admin'}>Admin</NavLink>
          )}
        </nav>

      </div>
    </header>
  );
}
