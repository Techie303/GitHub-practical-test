import { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';
import { Container } from './Container';
import './Navbar.css';

export function Navbar({
  brand,
  brandHref = '#top',
  links = [],
  activeHref,
  actions,
  className,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    const desktopQuery = window.matchMedia('(min-width: 768px)');
    function handleViewportChange(event) {
      if (event.matches) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    desktopQuery.addEventListener('change', handleViewportChange);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      desktopQuery.removeEventListener('change', handleViewportChange);
    };
  }, [menuOpen]);

  return (
    <header className={cn('navbar', className)}>
      <Container className="navbar__inner">
        <a href={brandHref} className="navbar__brand">
          <span className="navbar__brand-dot" aria-hidden="true" />
          <span>{brand}</span>
        </a>

        <div className="navbar__desktop">
          {links.length > 0 && (
            <nav className="navbar__links" aria-label="Primary navigation">
              {links.map((item) => {
                const isActive = activeHref === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'navbar__link',
                      isActive && 'navbar__link--active'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          )}
          {actions && <div className="navbar__actions">{actions}</div>}
        </div>

        {(links.length > 0 || actions) && (
          <button
            type="button"
            className="navbar__menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <svg
                className="navbar__menu-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            ) : (
              <svg
                className="navbar__menu-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            )}
          </button>
        )}
      </Container>

      {menuOpen && (links.length > 0 || actions) && (
        <div id="mobile-navigation" className="navbar__mobile-panel">
          <Container>
            {links.length > 0 && (
              <nav className="navbar__mobile-links" aria-label="Mobile navigation">
                {links.map((item) => {
                  const isActive = activeHref === item.href;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'navbar__mobile-link',
                        isActive && 'navbar__mobile-link--active'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            )}
            {actions && <div className="navbar__mobile-actions">{actions}</div>}
          </Container>
        </div>
      )}
    </header>
  );
}
