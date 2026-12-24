import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { listings, supportedStates, type PropertyListing } from './data/listings';
import {
  activeDemoAccount,
  demoApartmentListing,
  readDemoState,
  requestDemoApartment,
  type DemoAccount,
  type DemoListingVerification,
  type DemoState,
} from './data/demoStore';
import { DashboardPage } from './components/Dashboard';
import { DemoImage } from './components/DemoImage';
import { HomePage } from './components/HomePage';
import { SiteFooter, SiteHeader } from './components/SiteShell';
import { ThemeProvider } from './components/Theme';
import {
  AuthPage,
} from './components/AuthPages';
import {
  ShortletDetailPage,
  ShortletsLandingPage,
  ShortletsSearchPage,
} from './components/shortlets/ShortletPages';
import {
  AgentAttribution,
  LandlordConfirmation,
  PropertyGallery,
  PropertyMetadata,
} from './components/PropertyPresentation';
import { motionConfig, useMotionReveal } from './motion';
import {
  PWAExperienceProvider,
  PWAExperienceNotifications,
} from './components/PWAExperience';

type MotionRootStyle = React.CSSProperties & {
  '--motion-duration-fast': string;
  '--motion-duration-standard': string;
  '--motion-duration-route': string;
  '--motion-easing-standard': string;
};

const motionRootStyle: MotionRootStyle = {
  '--motion-duration-fast': `${motionConfig.durations.fast}ms`,
  '--motion-duration-standard': `${motionConfig.durations.standard}ms`,
  '--motion-duration-route': `${motionConfig.durations.route}ms`,
  '--motion-easing-standard': motionConfig.easings.standard,
};
type Filters = {
  search: string;
  state: string;
  location: string;
  propertyType: string;
  minRent: string;
  maxRent: string;
  sort: string;
};

const emptyFilters: Filters = {
  search: '',
  state: '',
  location: '',
  propertyType: '',
  minRent: '',
  maxRent: '',
  sort: 'relevance',
};

const propertyTypes = ['Self-contained', 'Mini flat', '2-bedroom flat', '3-bedroom flat', 'Duplex'];

function getAvailableListings(demoState: DemoState) {
  const landlordApartments = demoState.apartments.filter((apartment) => apartment.occupantId === null);
  return [...listings, ...landlordApartments.map(demoApartmentListing)];
}

function getAvailableStates(propertyListings: PropertyListing[]) {
  return [...new Set([...supportedStates, ...propertyListings.map((listing) => listing.state)])];
}

function getLocationsForState(propertyListings: PropertyListing[], state: string) {
  if (!state) return [];
  return [...new Set(propertyListings
    .filter((listing) => listing.state.toLowerCase() === state.toLowerCase())
    .map((listing) => listing.location))]
    .sort((a, b) => a.localeCompare(b));
}

function normalizeFilters(filters: Filters, propertyListings: PropertyListing[]): Filters {
  const state = getAvailableStates(propertyListings)
    .find((availableState) => availableState.toLowerCase() === filters.state.toLowerCase()) ?? '';
  const location = getLocationsForState(propertyListings, state)
    .find((availableLocation) => availableLocation.toLowerCase() === filters.location.toLowerCase()) ?? '';
  return { ...filters, state, location };
}

function readFiltersFromUrl(): Filters {
  const params = new URLSearchParams(window.location.search);
  return {
    search: params.get('search') ?? '',
    state: params.get('state') ?? '',
    location: params.get('location') ?? '',
    propertyType: params.get('type') ?? '',
    minRent: params.get('minRent') ?? '',
    maxRent: params.get('maxRent') ?? '',
    sort: params.get('sort') ?? 'relevance',
  };
}

function updateUrl(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.state) params.set('state', filters.state);
  if (filters.location) params.set('location', filters.location);
  if (filters.propertyType) params.set('type', filters.propertyType);
  if (filters.minRent) params.set('minRent', filters.minRent);
  if (filters.maxRent) params.set('maxRent', filters.maxRent);
  if (filters.sort !== 'relevance') params.set('sort', filters.sort);
  const query = params.toString();
  window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
}

function formatNaira(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

function updateWithViewTransition(update: () => void) {
  const transitionDocument = document as Document & {
    startViewTransition?: (callback: () => void) => unknown;
  };
  const reducedMotion = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (transitionDocument.startViewTransition && !reducedMotion) {
    transitionDocument.startViewTransition(() => flushSync(update));
    return;
  }
  update();
}

function transitionName(prefix: string, id: string) {
  return `${prefix}-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

function landlordConfirmationLabel(verification: DemoListingVerification | null | undefined) {
  if (!verification) return 'No landlord confirmation';
  if (verification.status === 'approved') return 'Landlord confirmation approved · simulated';
  if (verification.status === 'rejected') return 'Landlord confirmation rejected · simulated';
  if (verification.status === 'revoked') return 'Landlord confirmation revoked · simulated';
  return 'Pending landlord confirmation';
}

function landlordConfirmationClass(verification: DemoListingVerification | null | undefined) {
  return verification?.status ? `verification-state is-${verification.status}` : 'verification-state is-none';
}

function DemoBadge() {
  return <span className="demo-badge"><span aria-hidden="true">●</span> Demo listing</span>;
}

function getWhatsAppNumber(phone: string | undefined) {
  if (!phone) return null;
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) return `234${digits.slice(1)}`;
  if (digits.startsWith('234') || trimmed.startsWith('+')) return digits;
  return null;
}

function PropertyActions({
  listing,
  agent,
  verification,
}: {
  listing: PropertyListing;
  agent?: DemoAccount | null;
  verification?: DemoListingVerification | null;
}) {
  const listingUrl = new URL(`/properties/${encodeURIComponent(listing.id)}`, window.location.origin).toString();
  const confirmationStatus = verification?.status === 'approved'
    ? 'Landlord confirmation approved (simulated)'
    : verification
      ? `Landlord confirmation ${verification.status} (simulated)`
      : 'No landlord confirmation on record';
  const shareText = [
    listing.title,
    `${listing.neighborhood}, ${listing.location}, ${listing.state}`,
    `${formatNaira(listing.rent)} per year`,
    `${listing.bedrooms} ${listing.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · ${listing.bathrooms} ${listing.bathrooms === 1 ? 'bathroom' : 'bathrooms'}`,
    `Responsible agent: ${agent?.name ?? 'No agent assigned'}`,
    confirmationStatus,
    `View property: ${listingUrl}`,
  ].join('\n');
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const agentNumber = getWhatsAppNumber(agent?.phone);
  const inquiryUrl = agentNumber
    ? `https://wa.me/${agentNumber}?text=${encodeURIComponent(`Hi, I'm enquiring about ${listing.title}: ${listingUrl}`)}`
    : null;
  const groupUrl = import.meta.env.VITE_DWELLSAFE_WHATSAPP_GROUP_URL?.trim();
  const validGroupUrl = groupUrl && /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+$/.test(groupUrl) ? groupUrl : null;

  return (
    <div className="property-contact-actions-wrap">
      <div className="property-contact-actions">
        <a className="button button-outline" href={shareUrl} target="_blank" rel="noopener noreferrer">
          Share on WhatsApp
        </a>
        {inquiryUrl ? (
          <a className="button button-primary" href={inquiryUrl} target="_blank" rel="noopener noreferrer">
            Contact agent on WhatsApp
          </a>
        ) : validGroupUrl ? (
          <a className="button button-primary" href={validGroupUrl} target="_blank" rel="noopener noreferrer">
            WhatsApp inquiry group
          </a>
        ) : null}
      </div>
      <p className="property-anti-scam-notice">
        <span aria-hidden="true">🛡️</span> <strong>Anti-Scam Notice:</strong> Never transfer inspection fees or deposits off-platform. Inspect in person before making any commitments.
      </p>
    </div>
  );
}

function PropertyCard({ listing, action, agent, verification, motionDelay = 0 }: {
  listing: PropertyListing;
  action?: React.ReactNode;
  agent?: DemoAccount | null;
  verification?: DemoListingVerification | null;
  motionDelay?: number;
}) {
  const cardRef = useRef<HTMLElement>(null);
  useMotionReveal(cardRef, motionDelay);
  const coverImage = listing.images.find((image) => image.isCover) ?? listing.images[0];

  return (
    <article
      className="property-card"
      ref={cardRef}
      style={{ viewTransitionName: transitionName('listing-card', listing.id) }}
    >
      <a className="property-image-link" href={`/properties/${listing.id}`} aria-label={`View ${listing.title}${listing.images.length ? ` with ${listing.images.length} photos` : ''}`}>
        {coverImage
          ? <DemoImage
            className="property-image"
            src={coverImage.thumbSrc ?? coverImage.src}
            alt={coverImage.alt}
            loading="lazy"
            style={{ viewTransitionName: transitionName('property-image', listing.id) }}
          />
          : <span className="property-card-image-placeholder" role="img" aria-label="No property photos available">⌂</span>}
        <DemoBadge />
        <span className="image-location">{listing.neighborhood}</span>
        <span className="photo-count-badge">{listing.images.length} {listing.images.length === 1 ? 'photo' : 'photos'}</span>
      </a>
      <div className="property-card-body">
        <div className="property-card-heading">
          <div>
            <p className="property-type">{listing.propertyType}</p>
            <h3><a href={`/properties/${listing.id}`}>{listing.title}</a></h3>
          </div>
          <span className={landlordConfirmationClass(verification)}>{landlordConfirmationLabel(verification)}</span>
        </div>
        <p className="property-address">{listing.location}, {listing.state}</p>
        <div className="property-facts">
          <span>{listing.bedrooms} {listing.bedrooms === 1 ? 'bedroom' : 'bedrooms'}</span>
          <span>{listing.bathrooms} {listing.bathrooms === 1 ? 'bath' : 'baths'}</span>
          <span>{listing.furnishing}</span>
        </div>
        <div className="property-card-bottom">
          <p className="property-price">{formatNaira(listing.rent)} <span>/ year</span></p>
          <a className="text-link" href={`/properties/${listing.id}`}>View details <span aria-hidden="true">→</span></a>
        </div>
        <PropertyActions listing={listing} agent={agent} verification={verification} />
        {action}
      </div>
    </article>
  );
}

function ListingsPage() {
  const [demoState, setDemoState] = useState<DemoState>(() => readDemoState());
  const landlordApartments = demoState.apartments.filter((apartment) => apartment.occupantId === null);
  const availableListings = useMemo(() => getAvailableListings(demoState), [demoState.apartments]);
  const [filters, setFilters] = useState<Filters>(() => normalizeFilters(readFiltersFromUrl(), availableListings));
  const [requestMessage, setRequestMessage] = useState('');
  const account = activeDemoAccount(demoState);

  useEffect(() => {
    const handlePopState = () => updateWithViewTransition(() => {
      setFilters(normalizeFilters(readFiltersFromUrl(), availableListings));
    });
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [availableListings]);

  useEffect(() => updateUrl(filters), [filters]);

  const filteredListings = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();
    const results = availableListings.filter((listing) => {
      const matchesSearch = !searchTerm || `${listing.title} ${listing.location} ${listing.neighborhood} ${listing.state} ${listing.propertyType}`.toLowerCase().includes(searchTerm);
      const matchesState = !filters.state || listing.state.toLowerCase() === filters.state.toLowerCase();
      const matchesLocation = !filters.location || listing.location.toLowerCase() === filters.location.toLowerCase();
      const matchesType = !filters.propertyType || listing.propertyType === filters.propertyType;
      const minRent = filters.minRent ? Number(filters.minRent) : 0;
      const maxRent = filters.maxRent ? Number(filters.maxRent) : Number.POSITIVE_INFINITY;
      return matchesSearch && matchesState && matchesLocation && matchesType && listing.rent >= minRent && listing.rent <= maxRent;
    });

    if (filters.sort === 'price-low') return results.sort((a, b) => a.rent - b.rent);
    if (filters.sort === 'price-high') return results.sort((a, b) => b.rent - a.rent);
    return results.sort((a, b) => b.relevance - a.relevance);
  }, [filters, availableListings]);

  const setFilter = (key: keyof Filters, value: string) => {
    const next = normalizeFilters({ ...filters, [key]: value }, availableListings);
    updateWithViewTransition(() => {
      setFilters(next);
      updateUrl(next);
    });
  };

  const clearFilters = () => {
    updateWithViewTransition(() => {
      setFilters(emptyFilters);
      updateUrl(emptyFilters);
    });
  };

  return (
    <>
      <SiteHeader />
      <main className="listings-page section-wrap">
        <div className="listings-heading">
        <div><p className="eyebrow">Find your next place</p><h1>Homes for rent in Nigeria</h1><p>Browse demo rentals by category, location, and budget.</p></div>
          <div className="result-count"><strong>{filteredListings.length}</strong><span>{filteredListings.length === 1 ? 'sample home' : 'sample homes'}</span></div>
        </div>
        <p className="demo-disclaimer listings-disclaimer"><DemoBadge /> These listings are fictional demonstration data, not real homes or agent offers.</p>
        <div className="listings-layout">
          <aside className="filter-panel" aria-label="Filter properties">
            <div className="filter-panel-heading"><h2>Filter homes</h2><button className="clear-filters" type="button" onClick={clearFilters}>Clear all</button></div>
            <label className="filter-field">
              <span>Search by keyword</span>
              <input type="search" placeholder="Area, city or keyword" value={filters.search} onChange={(event) => setFilter('search', event.target.value)} />
            </label>
            <label className="filter-field">
              <span>State</span>
              <select value={filters.state} onChange={(event) => setFilter('state', event.target.value)}>
                <option value="">All states</option>
                {getAvailableStates(availableListings).map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
            </label>
            <label className="filter-field">
              <span>Location</span>
              <select value={filters.location} disabled={!filters.state} onChange={(event) => setFilter('location', event.target.value)}>
                <option value="">{filters.state ? 'All locations' : 'Select a state first'}</option>
                {getLocationsForState(availableListings, filters.state).map((location) => <option key={location} value={location}>{location}</option>)}
              </select>
            </label>
            <label className="filter-field">
              <span>Property type</span>
              <select value={filters.propertyType} onChange={(event) => setFilter('propertyType', event.target.value)}>
                <option value="">All types</option>
                {[...new Set([...propertyTypes, ...landlordApartments.map((apartment) => apartment.propertyType)])].map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <fieldset className="rent-filter">
              <legend>Yearly rent (₦)</legend>
              <label className="filter-field"><span>Minimum rent</span><input inputMode="numeric" type="number" min="0" placeholder="No minimum" value={filters.minRent} onChange={(event) => setFilter('minRent', event.target.value)} /></label>
              <label className="filter-field"><span>Maximum rent</span><input inputMode="numeric" type="number" min="0" placeholder="No maximum" value={filters.maxRent} onChange={(event) => setFilter('maxRent', event.target.value)} /></label>
            </fieldset>
            <div className="filter-trust-note"><span aria-hidden="true">ⓘ</span><p>Demo data is used on this page. No properties shown here have been verified.</p></div>
          </aside>
          <section className="results-section" aria-live="polite">
            <div className="results-toolbar">
              <p><strong>{filteredListings.length}</strong> {filteredListings.length === 1 ? 'home' : 'homes'} found</p>
              <label className="sort-control"><span>Sort by</span><select value={filters.sort} onChange={(event) => setFilter('sort', event.target.value)}><option value="relevance">Relevance</option><option value="price-low">Rent: low to high</option><option value="price-high">Rent: high to low</option></select></label>
            </div>
            {requestMessage && <div className="form-alert form-alert-warning" role="status">{requestMessage}</div>}
            {filteredListings.length ? (
              <div className="property-grid">
                {filteredListings.map((listing, index) => {
                  const apartment = landlordApartments.find((saved) => saved.id === listing.id);
                  const agent = apartment?.agentId
                    ? demoState.accounts.find((person) => person.id === apartment.agentId) ?? null
                    : undefined;
                  const verification = demoState.verificationRecords?.find((record) => record.propertyId === listing.id) ?? null;
                  const previousRequest = apartment && account
                    ? demoState.requests.find((request) => request.apartmentId === apartment.id && request.tenantId === account.id)
                    : undefined;
                  let action: React.ReactNode;
                  if (apartment && account?.role === 'tenant') {
                    if (previousRequest) {
                      action = <p className={`request-status is-${previousRequest.status}`}>Request {previousRequest.status}</p>;
                    } else {
                      action = <button className="button button-primary property-request-button" type="button" onClick={() => {
                        try {
                          requestDemoApartment(apartment.id, account.id);
                          setDemoState(readDemoState());
                          setRequestMessage('Request sent to the landlord. You can track it from your tenant dashboard.');
                        } catch (error) {
                          setRequestMessage(error instanceof Error ? error.message : 'Could not send this demo request.');
                        }
                      }}>Request this apartment</button>;
                    }
                  } else if (apartment && !account) {
                    action = <a className="button button-outline property-request-button" href="/register/tenant">Create a tenant demo account to request</a>;
                  } else if (apartment && account?.role !== 'tenant') {
                    action = <a className="button button-outline property-request-button" href="/login">Sign in as a tenant to request</a>;
                  }
                  return (
                    <PropertyCard
                      key={listing.id}
                      listing={listing}
                      action={action}
                      agent={agent}
                      verification={verification}
                      motionDelay={index % 6 * motionConfig.staggerStep}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon" aria-hidden="true">⌕</span>
                <h2>No homes match those filters</h2>
                <p>Try a different location or rent range, or clear your filters to see all sample homes.</p>
                <button className="button button-primary" type="button" onClick={clearFilters}>Clear all filters</button>
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function PropertyDetailPage({
  listing,
  agent,
  landlord,
  verification,
}: {
  listing: PropertyListing;
  agent: DemoAccount | null;
  landlord: DemoAccount | null;
  verification: DemoListingVerification | null;
}) {
  const imageRef = useRef<HTMLDivElement>(null);
  const [contactBarVisible, setContactBarVisible] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    if (!image || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      setContactBarVisible(!entry.isIntersecting);
    });
    observer.observe(image);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <PropertyMetadata listing={listing} />
      <SiteHeader />
      <main className="detail-page section-wrap">
        <a className="back-link" href="/properties">← Back to homes</a>
        <div className="detail-image-wrap" ref={imageRef}>
          <PropertyGallery listing={listing} />
        </div>
        <div className="detail-content">
          <div>
            <p className="eyebrow">{listing.location}, {listing.state}</p>
            <h1>{listing.title}</h1>
            <p className="detail-description">{listing.description}</p>
          </div>
          <aside className="detail-facts">
            <span className={landlordConfirmationClass(verification)}>{landlordConfirmationLabel(verification)}</span>
            <p className="property-price">{formatNaira(listing.rent)} <span>/ year</span></p>
            <p>{listing.propertyType} · {listing.bedrooms} bedroom · {listing.bathrooms} bath</p>
            <p><strong>Sample listing only.</strong> This property and the agent details are fictional demonstration content.</p>
            <PropertyActions listing={listing} agent={agent} verification={verification} />
            <p className="detail-safety">Any landlord confirmation shown here is a simulated record, not independent proof of ownership, identity, or property condition. Do not treat this sample as a real offer or make payments based on demo information.</p>
          </aside>
        </div>
        <div className="detail-presentation-panels">
          <AgentAttribution agent={agent} />
          <LandlordConfirmation verification={verification} landlord={landlord} agent={agent} />
        </div>
      </main>
      <aside
        className={`detail-sticky-contact${contactBarVisible ? ' is-visible' : ''}`}
        aria-label="Contact about this listing"
        aria-hidden={!contactBarVisible}
      >
        <strong>{formatNaira(listing.rent)} <span>/ year</span></strong>
        <PropertyActions listing={listing} agent={agent} verification={verification} />
      </aside>
      <SiteFooter />
    </>
  );
}

function NotFoundPage() {
  return <><SiteHeader /><main className="not-found section-wrap"><p className="eyebrow">Page not found</p><h1>We couldn't find that page.</h1><a className="button button-primary" href="/">Back to DwellSafe</a></main><SiteFooter /></>;
}

function AppContent() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return <HomePage />;
  if (path === '/properties') return <ListingsPage />;
  if (path === '/shortlets') return <ShortletsLandingPage />;
  if (path === '/shortlets/explore' || path === '/shortlets/search') return <ShortletsSearchPage />;
  if (path === '/login' || path === '/signin') return <AuthPage route="login" />;
  if (path === '/register') return <AuthPage route="choose-role" />;
  if (path === '/register/landlord') return <AuthPage route="register-landlord" />;
  if (path === '/register/agent') return <AuthPage route="register-agent" />;
  if (path === '/register/tenant') return <AuthPage route="register-tenant" />;
  if (path === '/tenant/dashboard') return <DashboardPage role="tenant" />;
  if (path === '/forgot-password') return <AuthPage route="forgot-password" />;
  if (path === '/privacy') return <AuthPage route="privacy" />;
  if (path === '/terms') return <AuthPage route="terms" />;
  if (path === '/landlord/dashboard') return <DashboardPage role="landlord" />;
  if (path === '/agent/dashboard') return <DashboardPage role="agent" />;
  const shortletDetailMatch = path.match(/^\/shortlets\/([^/]+)$/);
  if (shortletDetailMatch) return <ShortletDetailPage id={shortletDetailMatch[1]} />;
  const detailMatch = path.match(/^\/properties\/([^/]+)$/);
  if (detailMatch) {
    const demoState = readDemoState();
    const dynamicApartments = demoState.apartments.filter((apartment) => apartment.occupantId === null);
    const dynamicListings = dynamicApartments
      .map(demoApartmentListing);
    const listing = [...listings, ...dynamicListings].find((item) => item.id === decodeURIComponent(detailMatch[1]));
    const apartment = dynamicApartments.find((item) => item.id === listing?.id);
    const agent = apartment?.agentId
      ? demoState.accounts.find((person) => person.id === apartment.agentId && person.role === 'agent') ?? null
      : null;
    const landlord = apartment
      ? demoState.accounts.find((person) => person.id === apartment.landlordId && person.role === 'landlord') ?? null
      : null;
    const verification = demoState.verificationRecords?.find((record) => record.propertyId === listing?.id) ?? null;
    return listing ? <PropertyDetailPage listing={listing} agent={agent} landlord={landlord} verification={verification} /> : <NotFoundPage />;
  }
  return <NotFoundPage />;
}

function App() {
  return (
    <PWAExperienceProvider>
      <ThemeProvider>
        <div className="motion-root" style={motionRootStyle}>
          <AppContent />
        </div>
        <PWAExperienceNotifications />
      </ThemeProvider>
    </PWAExperienceProvider>
  );
}

export default App;
