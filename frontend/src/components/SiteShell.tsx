import { useRef, useState, type KeyboardEvent } from 'react';
import { BrandLink } from './Brand';
import { ThemeToggle } from './Theme';
import { PWAInstallButton } from './PWAExperience';
import { IconClose, IconMenu } from './Icons';

export function SiteHeader({
  experience = 'rentals',
  variant = 'default',
}: {
  experience?: 'rentals' | 'shortlets';
  variant?: 'default' | 'home';
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setMenuOpen(false);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && menuOpen) {
      closeMenu();
      menuButtonRef.current?.focus();
    }
  };

  if (variant === 'home') {
    return (
      <header className="ds-header" onKeyDown={handleMenuKeyDown}>
        <div className="ds-header-inner">
          <BrandLink />
          <nav className="ds-header-nav" aria-label="Primary navigation">
            <a href="/properties">Explore rentals</a>
            <a href="/shortlets">Explore shortlets</a>
            <a href="#how-it-works">How verification works</a>
          </nav>
          <div className="ds-header-actions">
            <PWAInstallButton className="ds-btn ds-btn-outline ds-pwa-install" />
            <a className="ds-header-signin" href="/login">Sign in</a>
            <a className="ds-btn ds-btn-primary ds-header-cta" href="/register">Get started</a>
            <ThemeToggle variant="icon" />
            <button
              ref={menuButtonRef}
              className="ds-icon-btn ds-menu-trigger"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="home-mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="home-mobile-nav-drawer"
            className="ds-mobile-drawer"
            aria-label="Main navigation"
          >
            <a href="/properties" onClick={closeMenu}>Explore rentals</a>
            <a href="/shortlets" onClick={closeMenu}>Explore shortlets</a>
            <a href="#how-it-works" onClick={closeMenu}>How verification works</a>
            <PWAInstallButton className="ds-btn ds-btn-outline ds-w-full" />
            <a className="ds-btn ds-btn-primary ds-w-full" href="/register" onClick={closeMenu}>Get started</a>
          </nav>
        )}
      </header>
    );
  }

  return (
    <header className="site-header" onKeyDown={handleMenuKeyDown}>
      <div className="header-inner">
        <BrandLink />
        <button
          ref={menuButtonRef}
          className="mobile-menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-site-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
        <nav
          className={`main-nav ${menuOpen ? 'is-open' : ''}`}
          id="primary-site-navigation"
          aria-label="Main navigation"
        >
          <div className="main-nav-experiences" role="group" aria-label="Choose an accommodation experience">
            <a href="/" aria-current={experience === 'rentals' ? 'page' : undefined} onClick={closeMenu}>Rentals</a>
            <a href="/shortlets" aria-current={experience === 'shortlets' ? 'page' : undefined} onClick={closeMenu}>Shortlets</a>
          </div>
          {experience === 'shortlets' ? (
            <a href="/shortlets/explore" onClick={closeMenu}>Discover stays</a>
          ) : (
            <>
              <a href="/#how-it-works" onClick={closeMenu}>How it works</a>
              <a href="/#for-landlords" onClick={closeMenu}>For landlords</a>
              <a href="/#for-agents" onClick={closeMenu}>For agents</a>
            </>
          )}
          <div className="mobile-nav-actions">
            <ThemeToggle />
            <PWAInstallButton className="button button-outline pwa-mobile-install" />
            <a className="button button-outline" href="/login" onClick={closeMenu}>Sign in</a>
            <a className="button button-primary" href="/register" onClick={closeMenu}>Get started</a>
          </div>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <PWAInstallButton className="button button-outline pwa-header-install" />
          <a className="sign-in-link" href="/login">Sign in</a>
          <a className="button button-primary header-cta" href="/register">Get started</a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ variant = 'default' }: { variant?: 'default' | 'home' }) {
  if (variant === 'home') {
    return (
      <footer className="ds-footer">
        <div className="ds-footer-inner">
          <div className="ds-footer-left">
            <span className="ds-footer-brand">DwellSafe</span>
            <div className="ds-footer-links">
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <a href="mailto:support@dwellsafe.ng">Support</a>
            </div>
          </div>
          <p className="ds-footer-note">
            © {new Date().getFullYear()} DwellSafe. All current listings are fictional demo examples.
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <BrandLink />
          <p>Clearer property information for renters, guests, landlords, and agents across Nigeria.</p>
        </div>
        <div className="footer-links-group">
          <strong>Explore</strong>
          <a href="/">Rentals</a>
          <a href="/shortlets">Shortlets</a>
          <a href="/#how-it-works">How it works</a>
        </div>
        <div className="footer-links-group">
          <strong>For professionals</strong>
          <a href="/register/landlord">Landlords</a>
          <a href="/register/agent">Agents</a>
          <a href="/login">Sign in</a>
        </div>
        <div className="footer-links-group">
          <strong>Support</strong>
          <a href="mailto:support@dwellsafe.ng">Contact support</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
        <p className="footer-note">© {new Date().getFullYear()} DwellSafe. Verification is a helpful check, not a guarantee of a risk-free transaction.</p>
      </div>
    </footer>
  );
}
