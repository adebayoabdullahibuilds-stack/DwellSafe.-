import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { listings, type PropertyListing } from '../data/listings';
import { loadShortletProperties } from '../data/shortletsRepository';
import type { ShortletProperty } from '../data/shortlets';
import { SiteFooter, SiteHeader } from './SiteShell';
import {
  IconApartment,
  IconBadge,
  IconBed,
  IconHomeWork,
  IconLocation,
  IconSearch,
  IconShieldCheck,
} from './Icons';

type SearchMode = 'rentals' | 'shortlets';

const rentalPropertyTypes = [
  'Self-contained',
  'Mini flat',
  '2-bedroom flat',
  '3-bedroom flat',
  'Duplex',
];

const stateChips: Array<{ label: string; stateParam: string }> = [
  { label: 'Lagos', stateParam: 'Lagos' },
  { label: 'Abuja', stateParam: 'FCT' },
  { label: 'Oyo', stateParam: 'Oyo' },
  { label: 'Ogun', stateParam: 'Ogun' },
  { label: 'Ondo', stateParam: 'Ondo' },
  { label: 'Osun', stateParam: 'Osun' },
  { label: 'Ekiti', stateParam: 'Ekiti' },
];

const featuredRentalImages: Record<string, string> = {
  'demo-lekki-2bed': '/images/home-rental-lekki.webp',
  'demo-ikeja-mini': '/images/home-rental-ikeja.webp',
};

function formatNaira(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getFeaturedRentals(): PropertyListing[] {
  const preferred = ['demo-lekki-2bed', 'demo-ikeja-mini']
    .map((id) => listings.find((item) => item.id === id))
    .filter((item): item is PropertyListing => Boolean(item));
  return preferred.length === 2 ? preferred : listings.slice(0, 2);
}

export function HomePage() {
  const [mode, setMode] = useState<SearchMode>('rentals');
  const [shortlets, setShortlets] = useState<ShortletProperty[]>([]);
  const [shortletsLoading, setShortletsLoading] = useState(false);
  const [shortletsError, setShortletsError] = useState('');
  const rentalsTabRef = useRef<HTMLButtonElement>(null);
  const shortletsTabRef = useRef<HTMLButtonElement>(null);
  const featuredRentals = getFeaturedRentals();

  useEffect(() => {
    let cancelled = false;
    setShortletsLoading(true);
    setShortletsError('');
    loadShortletProperties()
      .then((items) => {
        if (cancelled) return;
        const featured = items.filter((item) => item.featured);
        setShortlets((featured.length ? featured : items).slice(0, 2));
      })
      .catch((error) => {
        if (cancelled) return;
        setShortletsError(error instanceof Error ? error.message : 'Could not load sample shortlets.');
      })
      .finally(() => {
        if (!cancelled) setShortletsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next: SearchMode = mode === 'rentals' ? 'shortlets' : 'rentals';
      setMode(next);
      window.requestAnimationFrame(() => {
        (next === 'rentals' ? rentalsTabRef : shortletsTabRef).current?.focus();
      });
    }
  };

  const isRentals = mode === 'rentals';

  return (
    <div className="ds-home-shell">
      <SiteHeader variant="home" />

      <main className="ds-home-main">
        {/* Hero & Unified Search Card */}
        <section className="ds-container ds-hero-grid" aria-label="Discover homes and stays">
          <div className="ds-hero-left">
            <div className="ds-hero-card">
              <img
                src="/images/home-hero.webp"
                alt="Sunlit modern Nigerian apartment living room with warm wood accents"
              />
              <div className="ds-hero-scrim">
                <h1>Find a home you can feel good about.</h1>
              </div>
            </div>
            <p className="ds-hero-subtitle">
              Long-term rentals and verified-intent shortlets across Nigeria, with honest status on every listing.
            </p>
          </div>

          <div className="ds-search-card">
            <div
              className="ds-tablist"
              role="tablist"
              aria-label="Accommodation experience"
              onKeyDown={handleTabKeyDown}
            >
              <button
                ref={rentalsTabRef}
                role="tab"
                id="tab-rentals"
                type="button"
                className="ds-tab"
                aria-selected={isRentals}
                aria-controls="panel-rentals-search"
                tabIndex={isRentals ? 0 : -1}
                onClick={() => setMode('rentals')}
              >
                <IconApartment size={18} />
                <span>Rentals</span>
              </button>
              <button
                ref={shortletsTabRef}
                role="tab"
                id="tab-shortlets"
                type="button"
                className="ds-tab"
                aria-selected={!isRentals}
                aria-controls="panel-shortlets-search"
                tabIndex={!isRentals ? 0 : -1}
                onClick={() => setMode('shortlets')}
              >
                <IconBed size={18} />
                <span>Shortlets</span>
              </button>
            </div>

            <form
              id="panel-rentals-search"
              role="tabpanel"
              aria-labelledby="tab-rentals"
              action="/properties"
              method="get"
              hidden={!isRentals}
              className="ds-search-form"
            >
              <label className="ds-field">
                <span className="ds-field-label">Where are you looking?</span>
                <div className="ds-input-icon-wrap">
                  <IconLocation size={18} className="ds-input-icon" />
                  <input
                    className="ds-input ds-input-with-icon"
                    type="text"
                    name="search"
                    placeholder="Lekki, Ikeja, Abuja, Ibadan..."
                  />
                </div>
              </label>

              <div className="ds-field-grid-2">
                <label className="ds-field">
                  <span className="ds-field-label">Property type</span>
                  <select className="ds-select" name="type" defaultValue="">
                    <option value="">Any type</option>
                    {rentalPropertyTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>

                <label className="ds-field">
                  <span className="ds-field-label">Max yearly rent</span>
                  <select className="ds-select" name="maxRent" defaultValue="">
                    <option value="">Any budget</option>
                    <option value="2000000">Up to ₦2m</option>
                    <option value="5000000">Up to ₦5m</option>
                    <option value="10000000">Up to ₦10m</option>
                    <option value="20000000">Up to ₦20m</option>
                  </select>
                </label>
              </div>

              <button className="ds-btn ds-btn-primary ds-w-full" type="submit">
                <IconSearch size={18} />
                <span>Search rental homes</span>
              </button>
            </form>

            <form
              id="panel-shortlets-search"
              role="tabpanel"
              aria-labelledby="tab-shortlets"
              action="/shortlets/explore"
              method="get"
              hidden={isRentals}
              className="ds-search-form"
            >
              <label className="ds-field">
                <span className="ds-field-label">Destination</span>
                <div className="ds-input-icon-wrap">
                  <IconLocation size={18} className="ds-input-icon" />
                  <input
                    className="ds-input ds-input-with-icon"
                    type="text"
                    name="location"
                    placeholder="Lekki, Ikeja, Wuse 2, Ikoyi..."
                  />
                </div>
              </label>

              <div className="ds-field-grid-2">
                <label className="ds-field">
                  <span className="ds-field-label">Check-in</span>
                  <input className="ds-input" type="date" name="checkIn" />
                </label>

                <label className="ds-field">
                  <span className="ds-field-label">Guests</span>
                  <select className="ds-select" name="guests" defaultValue="2">
                    <option value="1">1 guest</option>
                    <option value="2">2 guests</option>
                    <option value="4">4 guests</option>
                    <option value="6">6+ guests</option>
                  </select>
                </label>
              </div>

              <button className="ds-btn ds-btn-primary ds-w-full" type="submit">
                <IconSearch size={18} />
                <span>Search shortlet stays</span>
              </button>
            </form>
          </div>
        </section>

        {/* Explore by State Chips */}
        <section className="ds-section-bleed" aria-label="Explore by state">
          <div className="ds-container ds-section-head">
            <h2>Explore by state</h2>
            <a className="ds-link-sm" href={isRentals ? '/properties' : '/shortlets/explore'}>
              All states →
            </a>
          </div>
          <div className="ds-chips-row">
            {stateChips.map((chip) => (
              <a
                key={chip.stateParam}
                className="ds-state-chip"
                href={isRentals
                  ? `/properties?state=${encodeURIComponent(chip.stateParam)}`
                  : `/shortlets/explore?location=${encodeURIComponent(chip.label)}`}
              >
                <span className="ds-state-initial" aria-hidden="true">{chip.label.slice(0, 1)}</span>
                <span>{chip.label}</span>
              </a>
            ))}
          </div>
        </section>

        {/* Featured Listings / Shortlets Feed */}
        <section className="ds-container ds-section" aria-labelledby="featured-heading">
          <div className="ds-section-head ds-section-head-center">
            <div>
              <h2 id="featured-heading">
                {isRentals ? 'Featured rental homes' : 'Featured shortlet stays'}
              </h2>
              <p className="ds-section-sub">
                {isRentals
                  ? 'Sample listings to preview DwellSafe’s format.'
                  : 'Sample stays for short trips across Nigeria.'}
              </p>
            </div>
            <a className="ds-link-sm" href={isRentals ? '/properties' : '/shortlets/explore'}>
              Browse all →
            </a>
          </div>

          {isRentals ? (
            <div className="ds-featured-grid">
              {featuredRentals.map((listing) => {
                const imgSrc = featuredRentalImages[listing.id] ?? listing.images[0]?.src ?? listing.image;
                return (
                  <article className="ds-listing-card" key={listing.id}>
                    <a
                      className="ds-listing-media"
                      href={`/properties/${listing.id}`}
                      aria-label={`View ${listing.title}`}
                    >
                      <img src={imgSrc} alt={listing.imageAlt} loading="lazy" />
                      <span className="ds-demo-pill">Demo listing</span>
                    </a>
                    <div className="ds-listing-body">
                      <header className="ds-listing-head">
                        <span className="ds-listing-kicker">
                          {listing.propertyType} · {listing.neighborhood}, {listing.state === 'FCT' ? 'Abuja' : listing.location === listing.neighborhood ? listing.state : listing.location}
                        </span>
                        <h3>
                          <a href={`/properties/${listing.id}`}>{listing.title}</a>
                        </h3>
                        <p className="ds-listing-meta">
                          {listing.bedrooms} {listing.bedrooms === 1 ? 'bed' : 'beds'} · {listing.bathrooms} {listing.bathrooms === 1 ? 'bath' : 'baths'} · {listing.furnishing}
                        </p>
                      </header>
                      <div className="ds-listing-footer">
                        <p className="ds-listing-price">
                          {formatNaira(listing.rent)} <span>/ year</span>
                        </p>
                        <a className="ds-link-lg" href={`/properties/${listing.id}`}>
                          View →
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : shortletsLoading ? (
            <div className="ds-featured-placeholder" role="status">Loading sample stays…</div>
          ) : shortletsError ? (
            <div className="ds-featured-placeholder" role="alert">{shortletsError}</div>
          ) : (
            <div className="ds-featured-grid">
              {shortlets.map((stay, index) => {
                const imgSrc = index === 0 ? '/images/home-shortlet-studio.webp' : (stay.images[0]?.src ?? '/images/home-shortlet-studio.webp');
                return (
                  <article className="ds-listing-card" key={stay.id}>
                    <a
                      className="ds-listing-media"
                      href={`/shortlets/${stay.id}`}
                      aria-label={`View ${stay.title}`}
                    >
                      <img src={imgSrc} alt={stay.images[0]?.alt ?? stay.title} loading="lazy" />
                      <span className="ds-demo-pill">Sample stay</span>
                    </a>
                    <div className="ds-listing-body">
                      <header className="ds-listing-head">
                        <span className="ds-listing-kicker">
                          {stay.propertyType} · {stay.neighborhood}, {stay.city}
                        </span>
                        <h3>
                          <a href={`/shortlets/${stay.id}`}>{stay.title}</a>
                        </h3>
                        <p className="ds-listing-meta">
                          {stay.guests} {stay.guests === 1 ? 'guest' : 'guests'} · {stay.amenities.slice(0, 2).join(' · ')}
                        </p>
                      </header>
                      <div className="ds-listing-footer">
                        <p className="ds-listing-price">
                          {formatNaira(stay.nightlyRateNgn)} <span>/ night</span>
                        </p>
                        <a className="ds-link-lg" href={`/shortlets/${stay.id}`}>
                          View →
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Deep-Navy Honest Verification Banner */}
        <section id="how-it-works" className="ds-container" aria-labelledby="trust-banner-heading">
          <div className="ds-trust-banner">
            <div className="ds-trust-copy">
              <div className="ds-eyebrow-mint">
                <IconShieldCheck size={20} />
                <span>Honest verification</span>
              </div>
              <h2 id="trust-banner-heading">Know what’s checked—and what isn’t.</h2>
              <p>
                Badges show real check progress, never a blanket guarantee. Inspect in person before paying any fee or deposit.
              </p>
            </div>
            <a className="ds-trust-cta" href="/properties">
              See how checks work →
            </a>
          </div>
        </section>

        {/* Compact Landlord & Agent Strip */}
        <section className="ds-container ds-section" aria-label="For property professionals">
          <h2 className="ds-pro-title">Listing a property?</h2>
          <div className="ds-pro-grid">
            <article className="ds-pro-card" id="for-landlords">
              <div className="ds-pro-card-info">
                <span className="ds-pro-icon">
                  <IconHomeWork size={20} />
                </span>
                <div>
                  <h3>For landlords</h3>
                  <p>Represent your home clearly</p>
                </div>
              </div>
              <a className="ds-link-lg" href="/register/landlord">
                Start →
              </a>
            </article>

            <article className="ds-pro-card" id="for-agents">
              <div className="ds-pro-card-info">
                <span className="ds-pro-icon">
                  <IconBadge size={20} />
                </span>
                <div>
                  <h3>For agents</h3>
                  <p>Build trust in your areas</p>
                </div>
              </div>
              <a className="ds-link-lg" href="/register/agent">
                Start →
              </a>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter variant="home" />
    </div>
  );
}
