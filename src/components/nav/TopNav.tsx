import { Link, useLocation } from 'react-router-dom';
import { siteConfig } from '../../data/site';

export function TopNav() {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <header className="border-b border-sand-deep bg-cream-card/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="text-ink font-serif text-xl font-normal tracking-tight">
          {siteConfig.title}
        </div>
        <nav className="flex gap-6 text-xs uppercase tracking-[0.2em] font-mono text-ink-muted">
          {siteConfig.navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={active ? 'text-ink underline decoration-terracotta underline-offset-4' : 'transition hover:text-ink'}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
