export const shortletPropertyTypes = ['Apartment', 'Studio', 'Entire home', 'Serviced suite'] as const;
export type ShortletPropertyType = typeof shortletPropertyTypes[number];

export const shortletAmenityOptions = [
  'Air conditioning',
  'Generator backup',
  'Kitchen',
  'Parking',
  'Security',
  'Swimming pool',
  'Wi-Fi',
  'Workspace',
] as const;
export type ShortletAmenity = typeof shortletAmenityOptions[number];

export type ShortletImage = {
  src: string;
  alt: string;
};

export type ShortletProperty = {
  id: string;
  title: string;
  city: string;
  neighborhood: string;
  state: string;
  propertyType: ShortletPropertyType;
  nightlyRateNgn: number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  description: string;
  images: ShortletImage[];
  amenities: ShortletAmenity[];
  features: string[];
  houseRules: string[];
  host: {
    displayName: string;
    isDemonstrationData: true;
  };
  featured: boolean;
  recommended: boolean;
  createdAt: string;
};

export type ShortletSort = 'recommended' | 'price-low' | 'price-high' | 'newest';

export type ShortletFilters = {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  minPrice: string;
  maxPrice: string;
  propertyType: string;
  amenities: string[];
  sort: ShortletSort;
};

export function createDefaultShortletFilters(): ShortletFilters {
  return {
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 2,
    minPrice: '',
    maxPrice: '',
    propertyType: '',
    amenities: [],
    sort: 'recommended',
  };
}

function isShortletSort(value: string | null): value is ShortletSort {
  return value === 'recommended' || value === 'price-low' || value === 'price-high' || value === 'newest';
}

export function parseShortletFilters(search: string): ShortletFilters {
  const params = new URLSearchParams(search);
  const guestsValue = Number(params.get('guests'));
  const guests = Number.isInteger(guestsValue) && guestsValue > 0 ? Math.min(guestsValue, 10) : 2;
  const sort = params.get('sort');

  return {
    location: params.get('location') ?? '',
    checkIn: params.get('checkIn') ?? '',
    checkOut: params.get('checkOut') ?? '',
    guests,
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    propertyType: params.get('type') ?? '',
    amenities: params.getAll('amenity'),
    sort: isShortletSort(sort) ? sort : 'recommended',
  };
}

export function serializeShortletFilters(filters: ShortletFilters): string {
  const params = new URLSearchParams();
  if (filters.location) params.set('location', filters.location);
  if (filters.checkIn) params.set('checkIn', filters.checkIn);
  if (filters.checkOut) params.set('checkOut', filters.checkOut);
  if (filters.guests !== 2) params.set('guests', String(filters.guests));
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.propertyType) params.set('type', filters.propertyType);
  filters.amenities.forEach((amenity) => params.append('amenity', amenity));
  if (filters.sort !== 'recommended') params.set('sort', filters.sort);
  return params.toString();
}

function numericFilter(value: string, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function filterShortlets(
  properties: ShortletProperty[],
  filters: ShortletFilters,
): ShortletProperty[] {
  const location = filters.location.trim().toLocaleLowerCase();
  const minPrice = numericFilter(filters.minPrice, 0);
  const maxPrice = numericFilter(filters.maxPrice, Number.POSITIVE_INFINITY);
  const selectedAmenities = new Set(filters.amenities);

  const results = properties.filter((property) => {
    const searchableLocation = `${property.city} ${property.neighborhood} ${property.state}`.toLocaleLowerCase();
    return (!location || searchableLocation.includes(location))
      && property.nightlyRateNgn >= minPrice
      && property.nightlyRateNgn <= maxPrice
      && property.guests >= filters.guests
      && (!filters.propertyType || property.propertyType === filters.propertyType)
      && [...selectedAmenities].every((amenity) => property.amenities.some((candidate) => candidate === amenity));
  });

  if (filters.sort === 'price-low') return results.sort((left, right) => left.nightlyRateNgn - right.nightlyRateNgn);
  if (filters.sort === 'price-high') return results.sort((left, right) => right.nightlyRateNgn - left.nightlyRateNgn);
  if (filters.sort === 'newest') return results.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  return results.sort((left, right) => Number(right.recommended) - Number(left.recommended));
}
