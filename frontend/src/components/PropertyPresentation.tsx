import { useEffect, useRef, useState, type TouchEvent } from 'react';
import type { DemoAccount, DemoListingVerification } from '../data/demoStore';
import { propertyRoomTypes, type PropertyImage, type PropertyListing, type PropertyRoomType } from '../data/listings';
import { DemoImage } from './DemoImage';
import { filterPropertyImages, wrapGalleryIndex } from './propertyGalleryLogic';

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
        ? <DemoImage
          key={`${activeIndex}-${image.src}`}
          src={fullscreen ? image.src : image.thumbSrc ?? image.src}
          alt={image.label || image.alt}
          onError={() => setUnavailable(true)}
          loading="eager"
          fetchPriority={fullscreen ? 'auto' : 'high'}
          className={animationDirection ? `gallery-image-slide-${animationDirection}` : undefined}
          style={imageTransitionName ? { viewTransitionName: imageTransitionName } : undefined}
        />
        : <div className="property-gallery-fallback" role="img" aria-label={`${title}: image unavailable`}>
          <span aria-hidden="true">⌂</span>
          <p>Property image unavailable</p>
        </div>}
      {image?.verified && <span className="verified-photo-marker">✓ Verified photo</span>}
      {image && <span className="gallery-caption">{image.label || propertyRoomTypes.find((room) => room.value === image.roomType)?.label || 'Property photo'}</span>}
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
              <DemoImage src={thumbnail.thumbSrc ?? thumbnail.src} alt="" loading="lazy" />
              {thumbnail.verified && <span className="verified-thumbnail-marker" aria-hidden="true">✓</span>}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

export function PropertyGallery({ listing }: { listing: PropertyListing }) {
  const images = [...listing.images].sort((left, right) => Number(right.isCover) - Number(left.isCover) || left.position - right.position);
  const [activeIndex, setActiveIndex] = useState(0);
  const [roomFilter, setRoomFilter] = useState<PropertyRoomType | 'all'>('all');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [animationDirection, setAnimationDirection] = useState<'next' | 'previous' | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const showAllButtonRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const visibleImages = filterPropertyImages(images, roomFilter);
  const activeImageIndex = Math.min(activeIndex, Math.max(visibleImages.length - 1, 0));

  useEffect(() => {
    setActiveIndex(0);
    setRoomFilter('all');
    setAnimationDirection(null);
  }, [listing.id]);

  const previous = () => {
    if (!visibleImages.length) return;
    setAnimationDirection('previous');
    setActiveIndex((index) => wrapGalleryIndex(index - 1, visibleImages.length));
  };
  const next = () => {
    if (!visibleImages.length) return;
    setAnimationDirection('next');
    setActiveIndex((index) => wrapGalleryIndex(index + 1, visibleImages.length));
  };
  const selectImage = (index: number) => {
    if (index === activeIndex) return;
    const forwardDistance = (index - activeIndex + visibleImages.length) % visibleImages.length;
    setAnimationDirection(forwardDistance <= visibleImages.length / 2 ? 'next' : 'previous');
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
    setRoomFilter('all');
    setActiveIndex(0);
    setLightboxOpen(true);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  };
  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      previous();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      dialogRef.current?.close();
    } else if (event.key === 'Tab') {
      const dialog = dialogRef.current;
      const focusable = dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };
  const availableRoomTypes = [...new Set(images.map((image) => image.roomType))];
  const selectRoom = (roomType: PropertyRoomType | 'all') => {
    setRoomFilter(roomType);
    setActiveIndex(0);
  };
  const closeDialog = () => {
    dialogRef.current?.close();
    setLightboxOpen(false);
    showAllButtonRef.current?.focus();
  };

  return (
    <section className="property-gallery" aria-label={`${listing.title} photo gallery`}>
      <GalleryStage
        images={visibleImages}
        activeIndex={activeImageIndex}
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
        <p>{images.length ? `${images.length} ${images.length === 1 ? 'photo' : 'photos'}` : 'No property photos'}</p>
        <button ref={showAllButtonRef} type="button" className="gallery-fullscreen-button" onClick={openFullscreen} disabled={!images.length}>
          Show all photos
        </button>
      </div>
      {images.length > 0 && (
        <nav className="property-gallery-filters" aria-label="Filter property photos by room">
          <button type="button" className={roomFilter === 'all' ? 'is-active' : ''} aria-pressed={roomFilter === 'all'} onClick={() => selectRoom('all')}>All photos</button>
          {availableRoomTypes.map((roomType) => (
            <button type="button" key={roomType} className={roomFilter === roomType ? 'is-active' : ''} aria-pressed={roomFilter === roomType} onClick={() => selectRoom(roomType)}>
              {propertyRoomTypes.find((room) => room.value === roomType)?.label ?? 'Other'}
            </button>
          ))}
        </nav>
      )}
      {visibleImages.length > 1 && (
        <nav className="property-gallery-thumbnails" aria-label="Choose property image">
          {visibleImages.map((image, index) => (
            <button
              type="button"
              key={image.id ?? `${image.src}-${index}`}
              className={index === activeIndex ? 'is-active' : ''}
              aria-label={`Show ${image.label || propertyRoomTypes.find((room) => room.value === image.roomType)?.label || 'property'} photo ${index + 1}${image.verified ? ', verified photo' : ''}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => selectImage(index)}
            >
              <DemoImage src={image.thumbSrc ?? image.src} alt="" loading="lazy" />
              {image.verified && <span className="verified-thumbnail-marker" aria-hidden="true">✓</span>}
            </button>
          ))}
        </nav>
      )}
      <dialog className="property-gallery-dialog" ref={dialogRef} aria-label={`${listing.title} fullscreen gallery`} onKeyDown={handleDialogKeyDown} onClose={() => {
        setLightboxOpen(false);
        showAllButtonRef.current?.focus();
      }}>
        <button
          type="button"
          className="gallery-dialog-close"
          aria-label="Close fullscreen gallery"
          onClick={closeDialog}
        >
          Close
        </button>
        {lightboxOpen && (
          <GalleryStage
            images={visibleImages}
            activeIndex={activeImageIndex}
            title={listing.title}
            onPrevious={previous}
            onNext={next}
            onSelect={selectImage}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            animationDirection={animationDirection}
            fullscreen
          />
        )}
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
