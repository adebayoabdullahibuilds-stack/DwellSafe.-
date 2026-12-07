import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { ShortletFilters, ShortletImage, ShortletProperty } from '../../data/shortlets';
import { SiteFooter, SiteHeader } from '../SiteShell';

function ShortletImageView({
  image,
  alt = image.alt,
  loading = 'lazy',
  className,
}: {
  image: ShortletImage;
  alt?: string;
  loading?: 'eager' | 'lazy';
  className?: string;
}) {
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => setUnavailable(false), [image.src]);

  if (unavailable) {
    return <span className={`shortlet-image-fallback${className ? ` ${className}` : ''}`} role="img" aria-label={`${image.alt}: photo unavailable`}>Photo unavailable</span>;
  }
  return <img className={className} src={image.src} alt={alt} loading={loading} onError={() => setUnavailable(true)} />;
}

export function ShortletsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader experience="shortlets" />
      {children}
      <SiteFooter />
    </>
  );
}

export function formatNairaPerNight(amount: number) {
  const formatted = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
  return formatted;
}

export function formatShortletLocation(property: ShortletProperty) {
  const parts = [property.neighborhood, property.city];
  if (property.state.toLocaleLowerCase() !== property.city.toLocaleLowerCase()) parts.push(property.state);
  return parts.join(', ');
}

export function ShortletPropertyCard({ property }: { property: ShortletProperty }) {
  const cover = property.images[0];
  return (
    <article className="shortlet-card">
      <a className="shortlet-card-image" href={`/shortlets/${encodeURIComponent(property.id)}`} aria-label={`View ${property.title}`}>
        {cover
          ? <ShortletImageView image={cover} />
          : <span className="shortlet-image-fallback" role="img" aria-label="No property photos available">Photo unavailable</span>}
        <span className="shortlet-sample-badge">Sample listing</span>
        {property.featured && <span className="shortlet-featured-badge">Featured sample</span>}
      </a>
      <div className="shortlet-card-body">
        <div className="shortlet-card-heading">
          <div>
            <p className="shortlet-card-location">{formatShortletLocation(property)}</p>
            <h3><a href={`/shortlets/${encodeURIComponent(property.id)}`}>{property.title}</a></h3>
          </div>
          <span className="shortlet-card-type">{property.propertyType}</span>
        </div>
        <p className="shortlet-card-facts">
          <span>{property.guests} guests</span>
          <span>{property.bedrooms} {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'}</span>
          <span>{property.bathrooms} {property.bathrooms === 1 ? 'bath' : 'baths'}</span>
        </p>
        <div className="shortlet-card-bottom">
          <p><strong>{formatNairaPerNight(property.nightlyRateNgn)}</strong> <span>per night</span></p>
          <a className="text-link" href={`/shortlets/${encodeURIComponent(property.id)}`}>View stay <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </article>
  );
}

export function ShortletPropertyGrid({ properties }: { properties: ShortletProperty[] }) {
  return (
    <div className="shortlet-grid">
      {properties.map((property) => <ShortletPropertyCard key={property.id} property={property} />)}
    </div>
  );
}

export function DateRangeSelector({
  checkIn,
  checkOut,
  idPrefix,
  onChange,
}: {
  checkIn: string;
  checkOut: string;
  idPrefix: string;
  onChange: (range: Pick<ShortletFilters, 'checkIn' | 'checkOut'>) => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="shortlet-date-range">
      <label>
        <span>Check-in</span>
        <input
          id={`${idPrefix}-check-in`}
          type="date"
          name="checkIn"
          min={today}
          value={checkIn}
          onChange={(event) => onChange({ checkIn: event.target.value, checkOut })}
        />
      </label>
      <label>
        <span>Check-out</span>
        <input
          id={`${idPrefix}-check-out`}
          type="date"
          name="checkOut"
          min={checkIn || today}
          value={checkOut}
          onChange={(event) => onChange({ checkIn, checkOut: event.target.value })}
        />
      </label>
    </div>
  );
}

export function GuestSelector({
  guests,
  id,
  maximum = 10,
  onChange,
}: {
  guests: number;
  id: string;
  maximum?: number;
  onChange: (guests: number) => void;
}) {
  return (
    <label className="shortlet-guest-field" htmlFor={id}>
      <span>Guests</span>
      <select id={id} name="guests" value={guests} onChange={(event) => onChange(Number(event.target.value))}>
        {Array.from({ length: maximum }, (_, index) => index + 1).map((count) => (
          <option value={count} key={count}>{count} {count === 1 ? 'guest' : 'guests'}</option>
        ))}
      </select>
    </label>
  );
}

export function ShortletSearchForm({
  initialFilters,
  onSubmit,
  buttonLabel = 'Search stays',
  idPrefix,
}: {
  initialFilters: ShortletFilters;
  onSubmit: (filters: ShortletFilters) => void;
  buttonLabel?: string;
  idPrefix: string;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [error, setError] = useState('');
  useEffect(() => setFilters(initialFilters), [initialFilters]);
  const updateDates = (range: Pick<ShortletFilters, 'checkIn' | 'checkOut'>) => {
    setFilters((current) => ({ ...current, ...range }));
    setError('');
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (filters.checkIn && filters.checkOut && filters.checkOut <= filters.checkIn) {
      setError('Check-out must be after check-in.');
      return;
    }
    onSubmit(filters);
  };

  return (
    <form className="shortlet-search-form" onSubmit={submit}>
      <label className="shortlet-destination-field">
        <span>Where to?</span>
        <input
          name="location"
          type="search"
          autoComplete="off"
          list={`${idPrefix}-destinations`}
          placeholder="City, neighbourhood or state"
          value={filters.location}
          onChange={(event) => setFilters((current) => ({ ...current, location: event.target.value }))}
        />
        <datalist id={`${idPrefix}-destinations`}>
          <option value="Lagos" />
          <option value="Abuja" />
          <option value="Ibadan" />
          <option value="Calabar" />
        </datalist>
      </label>
      <DateRangeSelector
        idPrefix={idPrefix}
        checkIn={filters.checkIn}
        checkOut={filters.checkOut}
        onChange={updateDates}
      />
      <GuestSelector
        id={`${idPrefix}-guests`}
        guests={filters.guests}
        onChange={(guests) => setFilters((current) => ({ ...current, guests }))}
      />
      <button className="button button-primary shortlet-search-submit" type="submit">
        <span aria-hidden="true">⌕</span> {buttonLabel}
      </button>
      {error && <span className="shortlet-search-error" role="alert">{error}</span>}
    </form>
  );
}

export function ShortletGallery({ property }: { property: ShortletProperty }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const showAllButtonRef = useRef<HTMLButtonElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const imageCount = property.images.length;
  const activeImage = property.images[activeIndex];

  const openAt = (index: number) => {
    setActiveIndex(index);
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  };
  const move = (offset: number) => {
    if (!imageCount) return;
    setActiveIndex((index) => (index + offset + imageCount) % imageCount);
  };
  const close = () => {
    dialogRef.current?.close();
    showAllButtonRef.current?.focus();
  };

  return (
    <section className="shortlet-gallery" aria-label={`${property.title} photo gallery`}>
      <div className="shortlet-gallery-grid">
        {property.images.slice(0, 5).map((image, index) => (
          <button
            type="button"
            className={index === 0 ? 'shortlet-gallery-primary' : 'shortlet-gallery-supporting'}
            key={`${image.src}-${index}`}
            onClick={() => openAt(index)}
            aria-label={`Open photo ${index + 1}: ${image.alt}`}
          >
            <ShortletImageView image={image} loading={index === 0 ? 'eager' : 'lazy'} />
          </button>
        ))}
        {!imageCount && <div className="shortlet-image-fallback" role="img" aria-label="No property photos available">Photo unavailable</div>}
      </div>
      <button ref={showAllButtonRef} type="button" className="shortlet-view-photos" onClick={() => openAt(0)} disabled={!imageCount}>
        View all {imageCount} photos
      </button>
      <dialog
        className="shortlet-gallery-dialog"
        ref={dialogRef}
        aria-label={`${property.title} photo gallery`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            move(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            move(1);
          }
        }}
        onClose={() => showAllButtonRef.current?.focus()}
      >
        <div className="shortlet-gallery-dialog-heading">
          <span aria-live="polite">{imageCount ? `${activeIndex + 1} of ${imageCount}` : 'No photos'}</span>
          <button type="button" className="button button-outline" onClick={close}>Close gallery</button>
        </div>
        <div className="shortlet-gallery-viewer">
          {activeImage
            ? <ShortletImageView image={activeImage} loading="eager" />
            : <p>No photos available.</p>}
          {imageCount > 1 && (
            <>
              <button type="button" className="shortlet-gallery-arrow is-previous" aria-label="Previous photo" onClick={() => move(-1)}>‹</button>
              <button type="button" className="shortlet-gallery-arrow is-next" aria-label="Next photo" onClick={() => move(1)}>›</button>
            </>
          )}
        </div>
        {imageCount > 1 && (
          <nav className="shortlet-gallery-thumbnails" aria-label="Choose a property photo">
            {property.images.map((image, index) => (
              <button
                type="button"
                key={`${image.src}-thumb-${index}`}
                className={index === activeIndex ? 'is-active' : ''}
                aria-label={`Show photo ${index + 1}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                onClick={() => setActiveIndex(index)}
              >
                <ShortletImageView image={image} alt="" />
              </button>
            ))}
          </nav>
        )}
      </dialog>
    </section>
  );
}

export function ShortletHostInformation({ property }: { property: ShortletProperty }) {
  return (
    <section className="shortlet-info-panel" aria-labelledby="shortlet-host-title">
      <p className="eyebrow">Host information</p>
      <h2 id="shortlet-host-title">{property.host.displayName}</h2>
      <p>This is demonstration content, not a real host profile. No person, identity, landlord relationship, or agent authority has been verified.</p>
    </section>
  );
}

export function ShortletPricingSummary({ property }: { property: ShortletProperty }) {
  const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
  const [guests, setGuests] = useState(1);

  return (
    <aside className="shortlet-pricing-panel" aria-label="Stay dates and nightly price">
      <p className="shortlet-detail-price"><strong>{formatNairaPerNight(property.nightlyRateNgn)}</strong> <span>per night</span></p>
      <DateRangeSelector
        idPrefix="detail-stay"
        checkIn={dates.checkIn}
        checkOut={dates.checkOut}
        onChange={setDates}
      />
      <GuestSelector
        id="detail-stay-guests"
        guests={guests}
        maximum={property.guests}
        onChange={setGuests}
      />
      <p className="shortlet-date-disclaimer">Dates and guest count are for demonstration only. Availability has not been checked.</p>
      <button className="button button-primary shortlet-booking-disabled" type="button" disabled>
        Booking is not available yet
      </button>
      <p className="shortlet-fees-note">No additional fees are shown because no fee data is available.</p>
    </aside>
  );
}
