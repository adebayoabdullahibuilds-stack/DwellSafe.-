import { useEffect, useRef, useState, type TouchEvent } from 'react';
import type { DemoAccount, DemoListingVerification } from '../data/demoStore';
import type { PropertyImage, PropertyListing } from '../data/listings';

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
}

function GalleryStage({
  images,
  activeIndex,
  title,
  onPrevious,
  onNext,
  onSelect,
  onTouchStart,
  onTouchEnd,
  animationDirection,
  imageTransitionName,
  fullscreen = false,
}: {
  images: PropertyImage[];
  activeIndex: number;
  title: string;
  onPrevious: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  onTouchStart: (event: TouchEvent<HTMLDivElement>) => void;
  onTouchEnd: (event: TouchEvent<HTMLDivElement>) => void;
  animationDirection: 'next' | 'previous' | null;
  imageTransitionName?: string;
  fullscreen?: boolean;
}) {
  const image = images[activeIndex];
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => setUnavailable(false), [image?.src]);

  return (
    <div
      className={`property-gallery-stage${fullscreen ? ' is-fullscreen' : ''}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {image && !unavailable
        ? <img
          key={`${activeIndex}-${image.src}`}
          src={image.src}
          alt={image.alt}
          onError={() => setUnavailable(true)}
          className={animationDirection ? `gallery-image-slide-${animationDirection}` : undefined}
          style={imageTransitionName ? { viewTransitionName: imageTransitionName } : undefined}
        />
        : <div className="property-gallery-fallback" role="img" aria-label={`${title}: image unavailable`}>
          <span aria-hidden="true">⌂</span>
          <p>Property image unavailable</p>
        </div>}
      {images.length > 1 && (
        <>
          <button className="gallery-arrow gallery-previous" type="button" onClick={onPrevious} aria-label="Previous property image">‹</button>
          <button className="gallery-arrow gallery-next" type="button" onClick={onNext} aria-label="Next property image">›</button>
        </>
      )}
      {!fullscreen && <span className="demo-badge gallery-demo-badge"><span aria-hidden="true">●</span> Demo listing</span>}
      <span className="gallery-counter" aria-live="polite">
        {images.length ? `${activeIndex + 1} / ${images.length}` : 'No images'}
      </span>
      {fullscreen && images.length > 1 && (
        <nav className="gallery-fullscreen-thumbnails" aria-label="Choose property image">
          {images.map((thumbnail, index) => (
            <button
              type="button"
              key={`${thumbnail.src}-${index}`}
              className={index === activeIndex ? 'is-active' : ''}
              aria-label={`Show property image ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => onSelect(index)}
            >
              <img src={thumbnail.src} alt="" />
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

export function PropertyGallery({ listing }: { listing: PropertyListing }) {
  const images = listing.images.length ? listing.images : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationDirection, setAnimationDirection] = useState<'next' | 'previous' | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setAnimationDirection(null);
  }, [listing.id]);

  const previous = () => {
    setAnimationDirection('previous');
    setActiveIndex((index) => (index - 1 + images.length) % images.length);
  };
  const next = () => {
    setAnimationDirection('next');
    setActiveIndex((index) => (index + 1) % images.length);
  };
  const selectImage = (index: number) => {
    if (index === activeIndex) return;
    const forwardDistance = (index - activeIndex + images.length) % images.length;
    setAnimationDirection(forwardDistance <= images.length / 2 ? 'next' : 'previous');
    setActiveIndex(index);
  };
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStart.current = event.changedTouches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const end = event.changedTouches[0]?.clientX;
    if (touchStart.current === null || end === undefined) return;
    const distance = end - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) > 48) (distance > 0 ? previous : next)();
  };
  const openFullscreen = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  };

  return (
    <section className="property-gallery" aria-label={`${listing.title} photo gallery`}>
      <GalleryStage
        images={images}
        activeIndex={activeIndex}
        title={listing.title}
        onPrevious={previous}
        onNext={next}
        onSelect={selectImage}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        animationDirection={animationDirection}
        imageTransitionName={`property-image-${listing.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`}
      />
      <div className="gallery-controls">
        <p>Sample property images</p>
        <button type="button" className="gallery-fullscreen-button" onClick={openFullscreen} disabled={!images.length}>
          View fullscreen
        </button>
      </div>
      {images.length > 1 && (
        <nav className="property-gallery-thumbnails" aria-label="Choose property image">
          {images.map((image, index) => (
            <button
              type="button"
              key={`${image.src}-${index}`}
              className={index === activeIndex ? 'is-active' : ''}
              aria-label={`Show property image ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => selectImage(index)}
            >
              <img src={image.src} alt="" loading="lazy" />
            </button>
          ))}
        </nav>
      )}
      <dialog className="property-gallery-dialog" ref={dialogRef} aria-label={`${listing.title} fullscreen gallery`}>
        <button
          type="button"
          className="gallery-dialog-close"
          aria-label="Close fullscreen gallery"
          onClick={() => dialogRef.current?.close()}
        >
          Close
        </button>
        <GalleryStage
          images={images}
          activeIndex={activeIndex}
          title={listing.title}
          onPrevious={previous}
          onNext={next}
          onSelect={selectImage}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          animationDirection={animationDirection}
          fullscreen
        />
      </dialog>
    </section>
  );
}

export function AgentAttribution({ agent }: { agent: DemoAccount | null }) {
  return (
    <section className="property-info-panel agent-attribution" aria-labelledby="agent-attribution-title">
      <p className="eyebrow">Posted by</p>
      <h2 id="agent-attribution-title">Property representative</h2>
      {agent ? (
        <div className="agent-profile">
          <span className="agent-avatar" aria-hidden="true">{initials(agent.name) || 'A'}</span>
          <div className="agent-profile-details">
            <strong>{agent.name}</strong>
            <span>Demo listing agent</span>
            <span className={`agent-demo-status${agent.agentOnboardingStatus === 'verified' ? ' is-verified' : ''}`}>
              {agent.agentOnboardingStatus === 'verified'
                ? 'Landlord relationship confirmed in demo'
                : agent.agentOnboardingStatus === 'rejected'
                  ? 'Demo onboarding declined'
                  : 'Demo onboarding pending'}
            </span>
            <a href={`mailto:${agent.email}`}>{agent.email}</a>
            {agent.phone && <a href={`tel:${agent.phone}`}>{agent.phone}</a>}
          </div>
        </div>
      ) : (
        <p className="dashboard-empty">No agent is assigned to this property. No representative identity is inferred for sample listings.</p>
      )}
    </section>
  );
}

const verificationLabels: Record<DemoListingVerification['status'], string> = {
  pending: 'Pending landlord confirmation',
  approved: 'Landlord confirmation approved · simulated',
  rejected: 'Landlord confirmation rejected · simulated',
  revoked: 'Landlord confirmation revoked · simulated',
};

function formatConfirmationDate(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(date);
}

export function LandlordConfirmation({
  verification,
  landlord,
  agent,
}: {
  verification: DemoListingVerification | null;
  landlord: DemoAccount | null;
  agent: DemoAccount | null;
}) {
  const status = verification?.status;
  const approved = status === 'approved';

  return (
    <section className="property-info-panel landlord-confirmation">
      <p className="eyebrow">Landlord confirmation</p>
      {approved && <span className="landlord-confirmation-badge">Landlord confirmed · demo simulation</span>}
      <details>
        <summary>
          {verification ? verificationLabels[verification.status] : 'No landlord confirmation on record'}
        </summary>
        {verification ? (
          <div className="confirmation-details">
            <p>This is a browser-only simulated confirmation. It is not independent proof of ownership, identity, legal title, or property condition.</p>
            {landlord && <p><strong>Demo landlord:</strong> {landlord.name}</p>}
            {approved && <p><strong>Confirmation date:</strong> {formatConfirmationDate(verification.approvedAt) ?? 'Date unavailable'}</p>}
            {approved && verification.verificationReference && <p><strong>Demo reference:</strong> {verification.verificationReference}</p>}
            <p><strong>Agent authorisation:</strong> {agent
              ? agent.agentOnboardingStatus === 'verified'
                ? 'Landlord relationship confirmed in demo'
                : 'Assigned demo agent relationship is not confirmed'
              : 'No agent assigned'}</p>
            {approved && <blockquote>{verification.confirmationStatement}</blockquote>}
            {status === 'rejected' && verification.rejectionReason && <p><strong>Reason:</strong> {verification.rejectionReason}</p>}
            {status === 'revoked' && verification.revocationReason && <p><strong>Revocation reason:</strong> {verification.revocationReason}</p>}
          </div>
        ) : (
          <p className="confirmation-details">This sample property has no linked landlord confirmation record. No ownership or identity check has been performed.</p>
        )}
      </details>
    </section>
  );
}

export function PropertyMetadata({ listing }: { listing: PropertyListing }) {
  useEffect(() => {
    const baseTitle = document.title;
    const description = `${listing.title} in ${listing.neighborhood}, ${listing.location}, ${listing.state}. ${listing.bedrooms} bedrooms, ${listing.bathrooms} bathrooms. Fictional demo property information.`;
    const canonicalUrl = new URL(`/properties/${encodeURIComponent(listing.id)}`, window.location.origin).toString();
    const metadata: Array<{ key: 'name' | 'property'; name: string; content: string }> = [
      { key: 'name', name: 'description', content: description },
      { key: 'property', name: 'og:type', content: 'website' },
      { key: 'property', name: 'og:title', content: `${listing.title} | DwellSafe` },
      { key: 'property', name: 'og:description', content: description },
      { key: 'property', name: 'og:image', content: listing.images[0]?.src ?? listing.image },
      { key: 'property', name: 'og:url', content: canonicalUrl },
    ];
    const previous = metadata.map(({ key, name, content }) => {
      const selector = key === 'property' ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      const existed = Boolean(element);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(key, name);
        document.head.append(element);
      }
      const oldContent = element.content;
      element.content = content;
      return { element, existed, oldContent };
    });
    document.title = `${listing.title} | DwellSafe`;

    return () => {
      document.title = baseTitle;
      previous.forEach(({ element, existed, oldContent }) => {
        if (existed) element.content = oldContent;
        else element.remove();
      });
    };
  }, [listing]);

  return null;
}
