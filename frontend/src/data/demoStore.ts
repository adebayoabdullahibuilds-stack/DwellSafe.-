import { fallbackPropertyImages, propertyRoomTypes, type PropertyImage, type PropertyListing } from './listings';
import { MAX_PROPERTY_IMAGES } from './demoImageStorage';

export const LANDLORD_CONFIRMATION_STATEMENT = 'I confirm that I am the landlord or authorised representative responsible for this property. I have authorised the agent identified on this listing to advertise and coordinate enquiries and inspections on my behalf. I confirm that the information and images supplied accurately represent the property to the best of my knowledge.';

export type DemoRole = 'tenant' | 'landlord' | 'agent';

export type DemoAccount = {
  id: string;
  role: DemoRole;
  name: string;
  email: string;
  phone: string;
  agentOnboardingMethod: 'self' | 'landlord' | null;
  agentOnboardingStatus: 'pending' | 'verified' | 'rejected' | null;
  verifyingLandlordId: string | null;
  identityDocumentType: DemoIdentityDocumentType | null;
  identityStatus: 'not-submitted' | 'pending';
};

export type DemoIdentityDocumentType = 'nin' | 'voters-card' | 'drivers-license';

export type DemoApartment = {
  id: string;
  landlordId: string;
  agentId: string | null;
  title: string;
  location: string;
  neighborhood: string;
  state: string;
  propertyType: string;
  rent: number;
  bedrooms: number;
  bathrooms: number;
  description: string;
  occupantId: string | null;
  images?: PropertyImage[] | string[];
};

export type DemoListingVerification = {
  id: string;
  landlordId: string;
  propertyId: string;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  submittedAt: string;
  approvedAt: string | null;
  rejectedAt: string | null;
  revokedAt: string | null;
  verificationReference: string | null;
  confirmationStatement: string;
  rejectionReason: string | null;
  revocationReason: string | null;
};

export type DemoRequest = {
  id: string;
  apartmentId: string;
  tenantId: string;
  agentId: string | null;
  status: 'pending' | 'accepted' | 'declined';
};

export type DemoAgentRating = {
  id: string;
  requestId: string;
  agentId: string;
  tenantId: string;
  score: number;
};

export type DemoState = {
  accounts: DemoAccount[];
  apartments: DemoApartment[];
  requests: DemoRequest[];
  ratings: DemoAgentRating[];
  verificationRecords?: DemoListingVerification[];
  activeAccountId: string | null;
};

const storageKey = 'dwellsafe-demo-state-v1';

function isDemoState(value: unknown): value is DemoState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return Array.isArray(state.accounts)
    && state.accounts.every((account) => typeof account === 'object' && account !== null
      && typeof account.id === 'string'
      && (account.role === 'tenant' || account.role === 'landlord' || account.role === 'agent')
      && typeof account.name === 'string'
      && typeof account.email === 'string'
      && typeof account.phone === 'string'
      && (account.agentOnboardingMethod === undefined || account.agentOnboardingMethod === null || account.agentOnboardingMethod === 'self' || account.agentOnboardingMethod === 'landlord')
      && (account.agentOnboardingStatus === undefined || account.agentOnboardingStatus === null || account.agentOnboardingStatus === 'pending' || account.agentOnboardingStatus === 'verified' || account.agentOnboardingStatus === 'rejected')
      && (account.verifyingLandlordId === undefined || account.verifyingLandlordId === null || typeof account.verifyingLandlordId === 'string')
      && (account.identityDocumentType === undefined || account.identityDocumentType === null || account.identityDocumentType === 'nin' || account.identityDocumentType === 'voters-card' || account.identityDocumentType === 'drivers-license')
      && (account.identityStatus === undefined || account.identityStatus === 'not-submitted' || account.identityStatus === 'pending'))
    && Array.isArray(state.apartments)
    && state.apartments.every((apartment) => typeof apartment === 'object' && apartment !== null
      && typeof apartment.id === 'string'
      && typeof apartment.landlordId === 'string'
      && (apartment.agentId === undefined || apartment.agentId === null || typeof apartment.agentId === 'string')
      && typeof apartment.title === 'string'
      && typeof apartment.location === 'string'
      && typeof apartment.neighborhood === 'string'
      && typeof apartment.state === 'string'
      && typeof apartment.propertyType === 'string'
      && typeof apartment.rent === 'number'
      && typeof apartment.bedrooms === 'number'
      && typeof apartment.bathrooms === 'number'
      && typeof apartment.description === 'string'
      && (apartment.occupantId === null || typeof apartment.occupantId === 'string')
      && (apartment.images === undefined || (Array.isArray(apartment.images) && apartment.images.every((image: unknown) =>
        typeof image === 'string'
        || (typeof image === 'object' && image !== null && typeof (image as Record<string, unknown>).src === 'string')))))
    && Array.isArray(state.requests)
    && state.requests.every((request) => typeof request === 'object' && request !== null
      && typeof request.id === 'string'
      && typeof request.apartmentId === 'string'
      && typeof request.tenantId === 'string'
      && (request.agentId === undefined || request.agentId === null || typeof request.agentId === 'string')
      && (request.status === 'pending' || request.status === 'accepted' || request.status === 'declined'))
    && (state.ratings === undefined || (Array.isArray(state.ratings) && state.ratings.every((rating) => typeof rating === 'object' && rating !== null
      && typeof rating.id === 'string'
      && typeof rating.requestId === 'string'
      && typeof rating.agentId === 'string'
      && typeof rating.tenantId === 'string'
      && Number.isInteger(rating.score)
      && Number(rating.score) >= 1
      && Number(rating.score) <= 5)))
    && (state.verificationRecords === undefined || (Array.isArray(state.verificationRecords) && state.verificationRecords.every((record) => typeof record === 'object' && record !== null
      && typeof record.id === 'string'
      && typeof record.landlordId === 'string'
      && typeof record.propertyId === 'string'
      && (record.status === 'pending' || record.status === 'approved' || record.status === 'rejected' || record.status === 'revoked')
      && typeof record.submittedAt === 'string'
      && (record.approvedAt === null || typeof record.approvedAt === 'string')
      && (record.rejectedAt === null || typeof record.rejectedAt === 'string')
      && (record.revokedAt === null || typeof record.revokedAt === 'string')
      && (record.verificationReference === null || typeof record.verificationReference === 'string')
      && typeof record.confirmationStatement === 'string'
      && (record.rejectionReason === null || typeof record.rejectionReason === 'string')
      && (record.revocationReason === null || typeof record.revocationReason === 'string'))))
    && (typeof state.activeAccountId === 'string' || state.activeAccountId === null);
}

export function readDemoState(): DemoState {
  const saved = window.localStorage.getItem(storageKey);
  if (!saved) return { accounts: [], apartments: [], requests: [], ratings: [], activeAccountId: null };

  const state: unknown = JSON.parse(saved);
  if (!isDemoState(state)) {
    throw new Error('Saved demo data is invalid. Clear this site’s local storage to restart the demo.');
  }
  const migratedApartments = state.apartments.map((apartment) => ({
    ...apartment,
    agentId: apartment.agentId ?? null,
    images: normalizeStoredImages(apartment),
  }));
  const verificationRecords = state.verificationRecords ?? state.apartments.map((apartment) => ({
    id: crypto.randomUUID(),
    landlordId: apartment.landlordId,
    propertyId: apartment.id,
    status: 'pending' as const,
    submittedAt: new Date().toISOString(),
    approvedAt: null,
    rejectedAt: null,
    revokedAt: null,
    verificationReference: null,
    confirmationStatement: '',
    rejectionReason: null,
    revocationReason: null,
  }));
  const normalized: DemoState = {
    ...state,
    accounts: state.accounts.map((account) => ({
      ...account,
      agentOnboardingMethod: account.agentOnboardingMethod ?? null,
      agentOnboardingStatus: account.agentOnboardingStatus ?? null,
      verifyingLandlordId: account.verifyingLandlordId ?? null,
      identityDocumentType: account.identityDocumentType ?? null,
      identityStatus: account.identityStatus ?? 'not-submitted',
    })),
    apartments: migratedApartments,
    requests: state.requests.map((request) => ({ ...request, agentId: request.agentId ?? null })),
    ratings: state.ratings ?? [],
    verificationRecords,
  };
  if (state.verificationRecords === undefined || state.apartments.some((apartment) =>
    apartment.images === undefined || apartment.images.some((image) => typeof image === 'string'))) {
    writeDemoState(normalized);
  }
  return normalized;
}

export function writeDemoState(state: DemoState) {
  window.localStorage.setItem(storageKey, JSON.stringify(state));
}

export function activeDemoAccount(state: DemoState) {
  return state.accounts.find((account) => account.id === state.activeAccountId) ?? null;
}

export function createDemoAccount(account: Omit<DemoAccount, 'id' | 'identityDocumentType' | 'identityStatus'>) {
  const state = readDemoState();
  if (state.accounts.some((saved) => saved.email.toLowerCase() === account.email.toLowerCase())) {
    throw new Error('An account with this email already exists in this browser. Sign in or use another email.');
  }
  if (account.role === 'agent' && account.agentOnboardingMethod === 'landlord') {
    const landlordExists = state.accounts.some((saved) => saved.id === account.verifyingLandlordId && saved.role === 'landlord');
    if (!landlordExists) {
      throw new Error('Choose a valid landlord for landlord verification when creating this demo agent account.');
    }
  }

  const created: DemoAccount = {
    ...account,
    id: crypto.randomUUID(),
    identityDocumentType: null,
    identityStatus: 'not-submitted',
  };
  writeDemoState({
    ...state,
    accounts: [...state.accounts, created],
    activeAccountId: created.id,
  });
  return created;
}

export function signInDemoAccount(email: string) {
  const state = readDemoState();
  const account = state.accounts.find((saved) => saved.email.toLowerCase() === email.toLowerCase());
  if (!account) throw new Error('No demo account was found for this email in this browser.');
  writeDemoState({ ...state, activeAccountId: account.id });
  return account;
}

export function signOutDemoAccount() {
  const state = readDemoState();
  writeDemoState({ ...state, activeAccountId: null });
}

function normalizeStoredImages(apartment: DemoApartment): PropertyImage[] {
  if (apartment.images === undefined) return fallbackPropertyImages(apartment.id, apartment.title);
  return apartment.images.map((image, index) => {
    if (typeof image === 'string') {
      return {
        id: `${apartment.id}-${index}`,
        src: image,
        thumbSrc: image,
        alt: `${apartment.title} — sample property view ${index + 1}`,
        roomType: 'other',
        label: null,
        position: index,
        isCover: index === 0,
        verified: false,
      };
    }
    return {
      ...image,
      id: image.id ?? `${apartment.id}-${index}`,
      thumbSrc: image.thumbSrc ?? image.src,
      alt: image.alt || image.label || `${apartment.title} — sample property view ${index + 1}`,
      roomType: propertyRoomTypes.some((room) => room.value === image.roomType) ? image.roomType : 'other',
      label: image.label ?? null,
      position: Number.isInteger(image.position) ? image.position : index,
      isCover: image.isCover ?? index === 0,
      verified: image.verified ?? false,
    };
  });
}

function normalizedCoverOrder(images: PropertyImage[]) {
  const coverIndex = images.findIndex((image) => image.isCover);
  const withOneCover = images.map((image, index) => ({ ...image, isCover: index === (coverIndex < 0 ? 0 : coverIndex) }));
  const coverFirst = withOneCover.slice().sort((left, right) => Number(right.isCover) - Number(left.isCover));
  return coverFirst.map((image, position) => ({ ...image, position }));
}

function validateDemoImageUrl(source: string) {
  if (source.startsWith('dwellsafe-local-image:')) return false;
  try {
    return new URL(source).protocol !== 'https:';
  } catch {
    return true;
  }
}

export function addDemoApartment(apartment: Omit<DemoApartment, 'id' | 'occupantId' | 'images'> & { images?: PropertyImage[] | string[] }) {
  const state = readDemoState();
  const id = crypto.randomUUID();
  const candidateImages = apartment.images ?? [];
  if (candidateImages.length > MAX_PROPERTY_IMAGES) throw new Error(`Add no more than ${MAX_PROPERTY_IMAGES} apartment photos.`);
  const images: PropertyImage[] = candidateImages.map((image, index) => typeof image === 'string'
    ? {
      src: image.trim(),
      thumbSrc: image.trim(),
      alt: `${apartment.title} — sample property view ${index + 1}`,
      roomType: 'other',
      label: null,
      position: index,
      isCover: index === 0,
      verified: false,
    }
    : image);
  if (images.some((image) => validateDemoImageUrl(image.src) || (image.thumbSrc && validateDemoImageUrl(image.thumbSrc)))) {
    throw new Error('Use HTTPS URLs or browser-local uploaded photos for demo apartment images.');
  }
  const orderedImages = normalizedCoverOrder(images);

  const created: DemoApartment = {
    ...apartment,
    id,
    occupantId: null,
    images: orderedImages,
  };
  const verification: DemoListingVerification = {
    id: crypto.randomUUID(),
    landlordId: apartment.landlordId,
    propertyId: created.id,
    status: 'pending',
    submittedAt: new Date().toISOString(),
    approvedAt: null,
    rejectedAt: null,
    revokedAt: null,
    verificationReference: null,
    confirmationStatement: '',
    rejectionReason: null,
    revocationReason: null,
  };
  writeDemoState({
    ...state,
    apartments: [...state.apartments, created],
    verificationRecords: [...(state.verificationRecords ?? []), verification],
  });
  return created;
}

export function updateDemoApartmentImages(actorId: string, propertyId: string, images: PropertyImage[]) {
  if (images.length > MAX_PROPERTY_IMAGES) throw new Error(`Add no more than ${MAX_PROPERTY_IMAGES} apartment photos.`);
  const state = readDemoState();
  const apartment = state.apartments.find((saved) => saved.id === propertyId);
  const actor = state.accounts.find((saved) => saved.id === actorId);
  if (!apartment || !actor || (actor.role !== 'landlord' && actor.role !== 'agent')
    || (apartment.landlordId !== actorId && apartment.agentId !== actorId)) {
    throw new Error('You are not authorised to manage photos for this apartment.');
  }
  if (images.some((image) => validateDemoImageUrl(image.src) || (image.thumbSrc && validateDemoImageUrl(image.thumbSrc)))) {
    throw new Error('Use HTTPS URLs or browser-local uploaded photos for demo apartment images.');
  }
  const orderedImages = normalizedCoverOrder(images);
  writeDemoState({
    ...state,
    apartments: state.apartments.map((saved) => saved.id === propertyId ? { ...saved, images: orderedImages } : saved),
  });
}

function findPendingVerification(state: DemoState, landlordId: string, propertyId: string) {
  const apartment = state.apartments.find((saved) => saved.id === propertyId && saved.landlordId === landlordId);
  const verification = state.verificationRecords?.find((saved) => saved.propertyId === propertyId && saved.landlordId === landlordId);
  if (!apartment || !verification) throw new Error('This property is not in your portfolio.');
  if (verification.status !== 'pending') throw new Error('This property is no longer awaiting landlord review.');
  return { apartment, verification };
}

export function approveDemoApartment(landlordId: string, propertyId: string) {
  const state = readDemoState();
  const { apartment, verification } = findPendingVerification(state, landlordId, propertyId);
  if (apartment.agentId) {
    const agent = state.accounts.find((saved) => saved.id === apartment.agentId && saved.role === 'agent');
    if (!agent || agent.agentOnboardingStatus !== 'verified') {
      throw new Error('The assigned demo agent must have a verified landlord relationship before approval.');
    }
  }
  const now = new Date().toISOString();
  const approved: DemoListingVerification = {
    ...verification,
    status: 'approved',
    approvedAt: now,
    verificationReference: `DS-DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    confirmationStatement: apartment.agentId
      ? LANDLORD_CONFIRMATION_STATEMENT
      : 'I confirm that I am the landlord or authorised representative responsible for this property. No agent is currently assigned to this listing. I confirm that the information and images supplied accurately represent the property to the best of my knowledge.',
    rejectionReason: null,
  };
  writeDemoState({
    ...state,
    verificationRecords: state.verificationRecords?.map((record) => record.id === verification.id ? approved : record) ?? [approved],
  });
  return approved;
}

export function rejectDemoApartment(landlordId: string, propertyId: string, reason: string) {
  const state = readDemoState();
  const { verification } = findPendingVerification(state, landlordId, propertyId);
  const rejected: DemoListingVerification = {
    ...verification,
    status: 'rejected',
    rejectedAt: new Date().toISOString(),
    rejectionReason: reason.trim() || null,
  };
  writeDemoState({
    ...state,
    verificationRecords: state.verificationRecords?.map((record) => record.id === verification.id ? rejected : record) ?? [rejected],
  });
  return rejected;
}

export function revokeDemoApartment(landlordId: string, propertyId: string, reason: string) {
  const state = readDemoState();
  const apartment = state.apartments.find((saved) => saved.id === propertyId && saved.landlordId === landlordId);
  const verification = state.verificationRecords?.find((saved) => saved.propertyId === propertyId && saved.landlordId === landlordId);
  if (!apartment || !verification) throw new Error('This property is not in your portfolio.');
  if (verification.status !== 'approved') throw new Error('Only an approved demo confirmation can be revoked.');
  const revoked: DemoListingVerification = {
    ...verification,
    status: 'revoked',
    revokedAt: new Date().toISOString(),
    revocationReason: reason.trim() || null,
  };
  writeDemoState({
    ...state,
    verificationRecords: state.verificationRecords?.map((record) => record.id === verification.id ? revoked : record) ?? [revoked],
  });
  return revoked;
}

export function submitDemoIdentity(accountId: string, documentType: DemoIdentityDocumentType) {
  const state = readDemoState();
  const account = state.accounts.find((saved) => saved.id === accountId);
  if (!account) throw new Error('This demo account could not be found.');

  writeDemoState({
    ...state,
    accounts: state.accounts.map((saved) => saved.id === accountId
      ? { ...saved, identityDocumentType: documentType, identityStatus: 'pending' }
      : saved),
  });
}

export function reviewDemoAgent(landlordId: string, agentId: string, status: 'verified' | 'rejected') {
  const state = readDemoState();
  const landlord = state.accounts.find((saved) => saved.id === landlordId && saved.role === 'landlord');
  const agent = state.accounts.find((saved) => saved.id === agentId && saved.role === 'agent');
  if (!landlord || !agent) throw new Error('The landlord or agent account could not be found.');
  if (agent.agentOnboardingStatus !== 'pending') {
    throw new Error('This agent onboarding request is no longer pending.');
  }
  if (agent.agentOnboardingMethod !== 'landlord' || agent.verifyingLandlordId !== landlordId) {
    throw new Error('Only the landlord specifically designated by this agent can review this onboarding request.');
  }

  writeDemoState({
    ...state,
    accounts: state.accounts.map((saved) => saved.id === agentId
      ? { ...saved, agentOnboardingStatus: status, verifyingLandlordId: landlordId }
      : saved),
  });
}

export function assignDemoAgent(landlordId: string, apartmentId: string, agentId: string | null) {
  const state = readDemoState();
  const apartment = state.apartments.find((saved) => saved.id === apartmentId && saved.landlordId === landlordId);
  if (!apartment) throw new Error('This apartment is not in your portfolio.');
  if (agentId) {
    const agent = state.accounts.find((saved) => saved.id === agentId && saved.role === 'agent');
    if (!agent || agent.agentOnboardingStatus !== 'verified') {
      throw new Error('Only a landlord-verified agent can be assigned to an apartment.');
    }
  }

  writeDemoState({
    ...state,
    apartments: state.apartments.map((saved) => saved.id === apartmentId ? { ...saved, agentId } : saved),
  });
}

export function requestDemoApartment(apartmentId: string, tenantId: string) {
  const state = readDemoState();
  const apartment = state.apartments.find((saved) => saved.id === apartmentId);
  if (!apartment || apartment.occupantId) throw new Error('This apartment is no longer available.');
  if (state.apartments.some((saved) => saved.occupantId === tenantId)) {
    throw new Error('Your demo account already has an assigned apartment.');
  }
  if (state.requests.some((request) => request.apartmentId === apartmentId && request.tenantId === tenantId)) {
    throw new Error('You have already requested this apartment.');
  }

  const created: DemoRequest = {
    id: crypto.randomUUID(),
    apartmentId,
    tenantId,
    agentId: apartment.agentId,
    status: 'pending',
  };
  writeDemoState({ ...state, requests: [...state.requests, created] });
}

export function rateDemoAgent(requestId: string, tenantId: string, score: number) {
  const state = readDemoState();
  const request = state.requests.find((saved) => saved.id === requestId && saved.tenantId === tenantId);
  if (!request || request.status !== 'accepted' || !request.agentId) {
    throw new Error('Only tenants with an accepted request involving an agent can leave a rating.');
  }
  if (!Number.isInteger(score) || score < 1 || score > 5) throw new Error('Choose a rating from 1 to 5 stars.');
  if (state.ratings.some((rating) => rating.requestId === requestId)) {
    throw new Error('You have already rated this agent for this request.');
  }

  writeDemoState({
    ...state,
    ratings: [...state.ratings, {
      id: crypto.randomUUID(),
      requestId,
      agentId: request.agentId,
      tenantId,
      score,
    }],
  });
}

export function respondToDemoRequest(requestId: string, status: 'accepted' | 'declined') {
  const state = readDemoState();
  const request = state.requests.find((saved) => saved.id === requestId && saved.status === 'pending');
  if (!request) throw new Error('This request is no longer pending.');

  const apartment = state.apartments.find((saved) => saved.id === request.apartmentId);
  if (!apartment || apartment.occupantId) throw new Error('This apartment is no longer available.');
  if (status === 'accepted' && state.apartments.some((saved) => saved.occupantId === request.tenantId)) {
    throw new Error('This tenant already has an assigned apartment.');
  }

  const requests = state.requests.map((saved) => {
    if (saved.id === requestId) return { ...saved, status };
    if (status === 'accepted' && saved.apartmentId === apartment.id && saved.status === 'pending') {
      return { ...saved, status: 'declined' as const };
    }
    return saved;
  });
  const apartments = status === 'accepted'
    ? state.apartments.map((saved) => saved.id === apartment.id ? { ...saved, occupantId: request.tenantId } : saved)
    : state.apartments;
  writeDemoState({ ...state, requests, apartments });
}

export function demoApartmentListing(apartment: DemoApartment): PropertyListing {
  const images = normalizeStoredImages(apartment);
  const orderedImages = normalizedCoverOrder(images);
  const cover = orderedImages.find((image) => image.isCover);
  return {
    id: apartment.id,
    title: apartment.title,
    location: apartment.location,
    neighborhood: apartment.neighborhood,
    state: apartment.state,
    propertyType: apartment.propertyType,
    rent: apartment.rent,
    bedrooms: apartment.bedrooms,
    bathrooms: apartment.bathrooms,
    furnishing: 'Not specified',
    image: cover?.thumbSrc ?? cover?.src ?? '',
    imageAlt: cover?.alt ?? 'No property photos available',
    images: orderedImages,
    description: apartment.description,
    relevance: 0,
  };
}
