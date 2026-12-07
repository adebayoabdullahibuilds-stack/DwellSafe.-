import { useRef, useState, type KeyboardEvent } from 'react';
import { BrandLink } from './Brand';
import { ThemeToggle } from './Theme';
import { PWAInstallButton } from './PWAExperience';

export function SiteHeader({ experience = 'rentals' }: { experience?: 'rentals' | 'shortlets' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setMenuOpen(false);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && menuOpen) {
      closeMenu();
      menuButtonRef.current?.focus();
    }
  };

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

export function SiteFooter() {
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
