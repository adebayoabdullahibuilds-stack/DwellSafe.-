import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createDefaultShortletFilters,
  filterShortlets,
  parseShortletFilters,
  serializeShortletFilters,
  shortletAmenityOptions,
  shortletPropertyTypes,
  type ShortletFilters,
  type ShortletProperty,
} from '../../data/shortlets';
import { loadShortletProperties, loadShortletProperty } from '../../data/shortletsRepository';
import {
  DateRangeSelector,
  formatNairaPerNight,
  formatShortletLocation,
  GuestSelector,
  ShortletGallery,
  ShortletHostInformation,
  ShortletPricingSummary,
  ShortletPropertyGrid,
  ShortletSearchForm,
  ShortletsLayout,
} from './ShortletComponents';

function useShortletProperties() {
  const [properties, setProperties] = useState<ShortletProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setProperties(await loadShortletProperties());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Shortlet listings could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { properties, loading, error, reload };
}

function ShortletsLoadState({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  if (loading) {
    return <p className="shortlet-load-state" role="status">Loading sample stays…</p>;
  }
  if (error) {
    return (
      <div className="shortlet-load-error" role="alert">
        <p>{error}</p>
        <button className="button button-outline" type="button" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  return null;
}

function submitSearch(filters: ShortletFilters) {
  const query = serializeShortletFilters(filters);
  window.location.assign(`/shortlets/explore${query ? `?${query}` : ''}`);
}

function StaySection({
  eyebrow,
  title,
  description,
  properties,
  link,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  properties: ShortletProperty[];
  link?: { href: string; label: string };
}) {
  if (!properties.length) return null;
  return (
    <section className="shortlet-section">
      <div className="shortlet-section-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {link && <a className="text-link" href={link.href}>{link.label} <span aria-hidden="true">→</span></a>}
      </div>
      <ShortletPropertyGrid properties={properties} />
    </section>
  );
}

export function ShortletsLandingPage() {
  const { properties, loading, error, reload } = useShortletProperties();
  const initialFilters = useMemo(createDefaultShortletFilters, []);
  const featured = properties.filter((property) => property.featured).slice(0, 3);
  const recentlyAdded = [...properties].sort((left, right) => right.createdAt.localeCompare(left.createdAt)).slice(0, 3);
  const recommended = properties.filter((property) => property.recommended).slice(0, 3);
  const destinations = [...new Set(properties.map((property) => property.city))];

  return (
    <ShortletsLayout>
      <main className="shortlets-landing">
        <section className="shortlets-hero">
          <div className="shortlets-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> Short stays, thoughtfully found</p>
            <h1>Find a stay that feels like <em>your place.</em></h1>
            <p>Discover sample short-term stays across Nigeria, with clear details on space, nightly price, and what is — and isn’t — known.</p>
            <span className="shortlets-demo-note">Demonstration listings only · no availability or bookings are confirmed</span>
          </div>
          <div className="shortlets-hero-image" aria-hidden="true" />
          <div className="shortlets-search-wrap">
            <ShortletSearchForm
              initialFilters={initialFilters}
              onSubmit={submitSearch}
              idPrefix="shortlets-home-search"
            />
            <p className="shortlet-date-disclaimer">Dates are search preferences only. Availability has not been checked.</p>
          </div>
        </section>

        <div className="shortlets-content section-wrap">
          <ShortletsLoadState loading={loading} error={error} onRetry={() => void reload()} />
          {!loading && !error && (
            <>
              <StaySection
                eyebrow="Places to start"
                title="Featured sample stays"
                description="A few fictional examples to help you explore the Shortlets experience."
                properties={featured}
                link={{ href: '/shortlets/explore', label: 'Browse all stays' }}
              />
              <section className="shortlet-section shortlet-destinations">
                <div className="shortlet-section-heading">
                  <div><p className="eyebrow">Explore somewhere new</p><h2>Popular destinations</h2></div>
                </div>
                <div className="shortlet-destination-list">
                  {destinations.map((destination, index) => (
                    <a
                      className={`shortlet-destination shortlet-destination-${index % 4}`}
                      href={`/shortlets/explore?location=${encodeURIComponent(destination)}`}
                      key={destination}
                    >
                      <span className="shortlet-destination-mark" aria-hidden="true">{destination.slice(0, 1)}</span>
                      <span><strong>{destination}</strong><small>Explore sample stays</small></span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </section>
              <StaySection
                eyebrow="Just added to our sample collection"
                title="Recently added"
                properties={recentlyAdded}
                link={{ href: '/shortlets/explore?sort=newest', label: 'See recent stays' }}
              />
              <StaySection
                eyebrow="A few ideas for your next trip"
                title="Recommended stays"
                description="Curated demo examples — not personalized recommendations."
                properties={recommended}
              />
              <section className="shortlets-discovery-cta">
                <div><p className="eyebrow">Your next stay starts here</p><h2>Explore all sample shortlets</h2><p>Compare locations, spaces, guest capacity, and nightly prices in one place.</p></div>
                <a className="button button-light" href="/shortlets/explore">Discover stays <span aria-hidden="true">→</span></a>
              </section>
            </>
          )}
        </div>
      </main>
    </ShortletsLayout>
  );
}

function updateShortletUrl(filters: ShortletFilters) {
  const query = serializeShortletFilters(filters);
  window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
}

export function ShortletsSearchPage() {
  const { properties, loading, error, reload } = useShortletProperties();
  const [filters, setFilters] = useState(() => parseShortletFilters(window.location.search));
  const results = useMemo(() => filterShortlets(properties, filters), [properties, filters]);

  useEffect(() => {
    const handlePopState = () => setFilters(parseShortletFilters(window.location.search));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    updateShortletUrl(filters);
  }, [filters]);

  const updateFilters = (changes: Partial<ShortletFilters>) => {
    const next = { ...filters, ...changes };
    setFilters(next);
    updateShortletUrl(next);
  };

  const clearFilters = () => {
    const cleared = createDefaultShortletFilters();
    setFilters(cleared);
    updateShortletUrl(cleared);
  };

  return (
    <ShortletsLayout>
      <main className="shortlets-search-page section-wrap">
        <div className="shortlets-results-heading">
          <div>
            <p className="eyebrow">DwellSafe Shortlets</p>
            <h1>Find a short stay</h1>
            <p>Compare fictional sample stays by area, nightly price, and guest capacity.</p>
          </div>
          {!loading && !error && <span className="shortlets-results-count">{results.length} {results.length === 1 ? 'sample stay' : 'sample stays'}</span>}
        </div>

        <ShortletSearchForm
          initialFilters={filters}
          onSubmit={(submitted) => updateFilters({
            location: submitted.location,
            checkIn: submitted.checkIn,
            checkOut: submitted.checkOut,
            guests: submitted.guests,
          })}
          buttonLabel="Update search"
          idPrefix="shortlets-results-search"
        />
        <p className="shortlet-date-disclaimer">Dates are search preferences only. Results do not confirm availability.</p>

        <div className="shortlets-results-layout">
          <aside className="shortlet-filters-panel" aria-label="Filter shortlet results">
            <details open>
              <summary>Filters</summary>
              <div className="shortlet-filter-content">
                <div className="shortlet-filter-heading">
                  <h2>Refine your search</h2>
                  <button type="button" className="clear-filters" onClick={clearFilters}>Clear all</button>
                </div>
                <label className="filter-field">
                  <span>Location</span>
                  <input
                    type="search"
                    placeholder="City or neighbourhood"
                    value={filters.location}
                    onChange={(event) => updateFilters({ location: event.target.value })}
                  />
                </label>
                <fieldset className="shortlet-price-range">
                  <legend>Nightly price (₦)</legend>
                  <label className="filter-field"><span>Minimum</span><input type="number" min="0" inputMode="numeric" placeholder="No minimum" value={filters.minPrice} onChange={(event) => updateFilters({ minPrice: event.target.value })} /></label>
                  <label className="filter-field"><span>Maximum</span><input type="number" min="0" inputMode="numeric" placeholder="No maximum" value={filters.maxPrice} onChange={(event) => updateFilters({ maxPrice: event.target.value })} /></label>
                </fieldset>
                <GuestSelector id="shortlets-filter-guests" guests={filters.guests} onChange={(guests) => updateFilters({ guests })} />
                <label className="filter-field">
                  <span>Property type</span>
                  <select value={filters.propertyType} onChange={(event) => updateFilters({ propertyType: event.target.value })}>
                    <option value="">All types</option>
                    {shortletPropertyTypes.map((propertyType) => <option value={propertyType} key={propertyType}>{propertyType}</option>)}
                  </select>
                </label>
                <fieldset className="shortlet-amenities-filter">
                  <legend>Amenities</legend>
                  {shortletAmenityOptions.map((amenity) => (
                    <label className="shortlet-amenity-option" key={amenity}>
                      <input
                        type="checkbox"
                        checked={filters.amenities.includes(amenity)}
                        onChange={(event) => {
                          const amenities = event.target.checked
                            ? [...filters.amenities, amenity]
                            : filters.amenities.filter((selected) => selected !== amenity);
                          updateFilters({ amenities });
                        }}
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </fieldset>
                <p className="shortlet-filter-disclaimer">All results are sample data. No listing or host verification is represented.</p>
              </div>
            </details>
          </aside>

          <section className="shortlets-results" aria-live="polite">
            <div className="shortlets-results-toolbar">
              <p>{loading ? 'Loading sample stays…' : `${results.length} ${results.length === 1 ? 'stay' : 'stays'} found`}</p>
              <label className="sort-control"><span>Sort by</span>
                <select value={filters.sort} onChange={(event) => {
                  const sort = event.target.value;
                  if (sort === 'recommended' || sort === 'price-low' || sort === 'price-high' || sort === 'newest') {
                    updateFilters({ sort });
                  }
                }}>
                  <option value="recommended">Recommended</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="newest">Recently added</option>
                </select>
              </label>
            </div>
            <ShortletsLoadState loading={loading} error={error} onRetry={() => void reload()} />
            {!loading && !error && (results.length ? (
              <ShortletPropertyGrid properties={results} />
            ) : (
              <div className="shortlet-empty-state">
                <span aria-hidden="true">⌕</span>
                <h2>No sample stays match these filters</h2>
                <p>Try a different area, price range, or guest count.</p>
                <button className="button button-primary" type="button" onClick={clearFilters}>Clear filters</button>
              </div>
            ))}
          </section>
        </div>
      </main>
    </ShortletsLayout>
  );
}

function ShortletDetailMetadata({ property }: { property: ShortletProperty }) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${property.title} | DwellSafe Shortlets`;
    return () => {
      document.title = previousTitle;
    };
  }, [property.title]);
  return null;
}

export function ShortletDetailPage({ id }: { id: string }) {
  const [property, setProperty] = useState<ShortletProperty | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setProperty(await loadShortletProperty(id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'This sample stay could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <ShortletsLayout>
      <main className="shortlet-detail-page section-wrap">
        <a className="back-link" href="/shortlets/explore">← Back to sample stays</a>
        <ShortletsLoadState loading={loading} error={error} onRetry={() => void reload()} />
        {!loading && !error && !property && (
          <div className="shortlet-empty-state">
            <h1>We couldn't find that sample stay.</h1>
            <a className="button button-primary" href="/shortlets/explore">Browse sample stays</a>
          </div>
        )}
        {!loading && !error && property && (
          <>
            <ShortletDetailMetadata property={property} />
            <div className="shortlet-detail-heading">
              <div>
                <p className="eyebrow">{formatShortletLocation(property)}</p>
                <h1>{property.title}</h1>
                <p>{property.propertyType} · {property.guests} guests · {property.bedrooms} {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · {property.bathrooms} {property.bathrooms === 1 ? 'bathroom' : 'bathrooms'}</p>
              </div>
              <span className="shortlet-sample-badge">Fictional demonstration listing</span>
            </div>
            <ShortletGallery property={property} />
            <div className="shortlet-detail-columns">
              <div className="shortlet-detail-information">
                <section className="shortlet-info-panel">
                  <p className="eyebrow">About this stay</p>
                  <h2>A little more about the space</h2>
                  <p>{property.description}</p>
                  <p className="shortlet-detail-location">{formatShortletLocation(property)}</p>
                </section>
                <section className="shortlet-info-panel">
                  <p className="eyebrow">What this sample includes</p>
                  <h2>Features</h2>
                  <ul className="shortlet-feature-list">{property.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
                </section>
                <section className="shortlet-info-panel">
                  <p className="eyebrow">Amenities</p>
                  <h2>Comforts and facilities</h2>
                  <ul className="shortlet-amenity-list">{property.amenities.map((amenity) => <li key={amenity}>{amenity}</li>)}</ul>
                </section>
                <section className="shortlet-info-panel">
                  <p className="eyebrow">Please note</p>
                  <h2>House rules</h2>
                  <ul className="shortlet-feature-list">{property.houseRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
                </section>
                <ShortletHostInformation property={property} />
              </div>
              <ShortletPricingSummary property={property} />
            </div>
            <p className="shortlet-detail-disclaimer">This is fictional demonstration content. Price, host details, amenities, and property information are not a real offer and have not been independently checked. No booking or availability service is connected.</p>
          </>
        )}
      </main>
    </ShortletsLayout>
  );
}
