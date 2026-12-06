export type PropertyListing = {
  id: string;
  title: string;
  location: string;
  neighborhood: string;
  state: string;
  propertyType: string;
  rent: number;
  bedrooms: number;
  bathrooms: number;
  furnishing: string;
  image: string;
  imageAlt: string;
  images: PropertyImage[];
  description: string;
  relevance: number;
};

export type PropertyRoomType = 'living_room' | 'bedroom' | 'kitchen' | 'bathroom' | 'toilet' | 'compound' | 'exterior' | 'other';

export type PropertyImage = {
  id?: string;
  src: string;
  thumbSrc?: string;
  alt: string;
  roomType: PropertyRoomType;
  label: string | null;
  position: number;
  isCover: boolean;
  verified: boolean;
};

export const propertyRoomTypes: Array<{ value: PropertyRoomType; label: string }> = [
  { value: 'living_room', label: 'Living room' },
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'toilet', label: 'Toilet' },
  { value: 'compound', label: 'Compound' },
  { value: 'exterior', label: 'Exterior' },
  { value: 'other', label: 'Other' },
];

function thumbnailSource(src: string) {
  try {
    const url = new URL(src);
    if (url.hostname === 'images.unsplash.com') url.searchParams.set('w', '400');
    return url.toString();
  } catch {
    return src;
  }
}

export const demoPhotos = {
  apartment: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
  living: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
  interior: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80',
  bedroom: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80',
  modern: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=80',
  home: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80',
};

function listingImages(title: string, ...sources: string[]): PropertyImage[] {
  const roomTypes: PropertyRoomType[] = ['living_room', 'bedroom', 'kitchen', 'exterior', 'other'];
  return sources.map((src, index) => ({
    id: `${title}-${index}`,
    src,
    thumbSrc: thumbnailSource(src),
    alt: `${title} — sample property view ${index + 1}`,
    roomType: roomTypes[index % roomTypes.length],
    label: null,
    position: index,
    isCover: index === 0,
    verified: false,
  }));
}

export function fallbackPropertyImages(id: string, title: string): PropertyImage[] {
  const sources = Object.values(demoPhotos);
  let seed = 0;
  for (const character of id) seed = (seed * 31 + character.charCodeAt(0)) >>> 0;
  const start = seed % sources.length;
  return Array.from({ length: 3 }, (_, index) => ({
    id: `${id}-${index}`,
    src: sources[(start + index) % sources.length],
    thumbSrc: thumbnailSource(sources[(start + index) % sources.length]),
    alt: `${title} — sample property view ${index + 1}`,
    roomType: (['living_room', 'bedroom', 'kitchen'] as const)[index],
    label: null,
    position: index,
    isCover: index === 0,
    verified: false,
  }));
}

export const supportedStates = ['Lagos', 'Ogun', 'Oyo', 'Osun', 'Ondo', 'Ekiti'] as const;

export const listings: PropertyListing[] = [
  {
    id: 'demo-lekki-2bed',
    title: 'Bright two-bedroom apartment',
    location: 'Lekki',
    neighborhood: 'Lekki Phase 1',
    state: 'Lagos',
    propertyType: '2-bedroom flat',
    rent: 8500000,
    bedrooms: 2,
    bathrooms: 2,
    furnishing: 'Unfurnished',
    image: demoPhotos.apartment,
    imageAlt: 'Sunlit sample apartment living room with neutral furnishings',
    images: listingImages('Bright two-bedroom apartment', demoPhotos.apartment, demoPhotos.living, demoPhotos.modern),
    description: 'A fictional sample listing for a two-bedroom apartment in Lekki Phase 1. Details are provided for demonstration only and do not describe an available real property.',
    relevance: 12,
  },
  {
    id: 'demo-lekki-mini',
    title: 'Neat mini flat near Admiralty Way',
    location: 'Lekki',
    neighborhood: 'Lekki Phase 1',
    state: 'Lagos',
    propertyType: 'Mini flat',
    rent: 5200000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Part-furnished',
    image: demoPhotos.living,
    imageAlt: 'Sample modern apartment lounge with a sofa and daylight',
    images: listingImages('Neat mini flat near Admiralty Way', demoPhotos.living, demoPhotos.interior, demoPhotos.bedroom),
    description: 'A fictional mini-flat example near Admiralty Way, included to demonstrate how property information may appear.',
    relevance: 10,
  },
  {
    id: 'demo-yaba-self-contained',
    title: 'Self-contained studio close to Yaba',
    location: 'Yaba',
    neighborhood: 'Sabo',
    state: 'Lagos',
    propertyType: 'Self-contained',
    rent: 1800000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    image: demoPhotos.interior,
    imageAlt: 'Compact sample studio interior with a bright window and simple decor',
    images: listingImages('Self-contained studio close to Yaba', demoPhotos.interior, demoPhotos.bedroom, demoPhotos.home),
    description: 'A fictional self-contained studio example in Sabo, Yaba. This is sample data and is not an offer to rent.',
    relevance: 9,
  },
  {
    id: 'demo-yaba-2bed',
    title: 'Two-bedroom flat in a quiet street',
    location: 'Yaba',
    neighborhood: 'Alagomeji',
    state: 'Lagos',
    propertyType: '2-bedroom flat',
    rent: 4300000,
    bedrooms: 2,
    bathrooms: 2,
    furnishing: 'Unfurnished',
    image: demoPhotos.bedroom,
    imageAlt: 'Sample apartment bedroom with a neatly made bed and soft daylight',
    images: listingImages('Two-bedroom flat in a quiet street', demoPhotos.bedroom, demoPhotos.apartment, demoPhotos.living),
    description: 'A fictional two-bedroom flat example in Alagomeji, Yaba, included for marketplace demonstration.',
    relevance: 8,
  },
  {
    id: 'demo-ikeja-mini',
    title: 'Airy mini flat in a gated compound',
    location: 'Ikeja',
    neighborhood: 'Alausa',
    state: 'Lagos',
    propertyType: 'Mini flat',
    rent: 3500000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    image: demoPhotos.modern,
    imageAlt: 'Sample apartment interior with a dining area and contemporary finishes',
    images: listingImages('Airy mini flat in a gated compound', demoPhotos.modern, demoPhotos.apartment, demoPhotos.interior),
    description: 'A fictional mini-flat example in Alausa, Ikeja. No actual property availability or verification is represented.',
    relevance: 11,
  },
  {
    id: 'demo-ikeja-self-contained',
    title: 'Compact self-contained apartment',
    location: 'Ikeja',
    neighborhood: 'Opebi',
    state: 'Lagos',
    propertyType: 'Self-contained',
    rent: 2200000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Part-furnished',
    image: demoPhotos.home,
    imageAlt: 'Sample compact apartment with a comfortable living area',
    images: listingImages('Compact self-contained apartment', demoPhotos.home, demoPhotos.interior, demoPhotos.bedroom),
    description: 'A fictional self-contained apartment example in Opebi, Ikeja, supplied as demonstration content only.',
    relevance: 7,
  },
  {
    id: 'demo-surulere-2bed',
    title: 'Two-bedroom home near Bode Thomas',
    location: 'Surulere',
    neighborhood: 'Bode Thomas',
    state: 'Lagos',
    propertyType: '2-bedroom flat',
    rent: 4800000,
    bedrooms: 2,
    bathrooms: 2,
    furnishing: 'Unfurnished',
    image: demoPhotos.living,
    imageAlt: 'Sample rental home living room with neutral sofa and natural light',
    images: listingImages('Two-bedroom home near Bode Thomas', demoPhotos.living, demoPhotos.modern, demoPhotos.apartment),
    description: 'A fictional two-bedroom apartment example near Bode Thomas, Surulere. It is not a real rental offer.',
    relevance: 6,
  },
  {
    id: 'demo-surulere-mini',
    title: 'Well-kept mini flat in Surulere',
    location: 'Surulere',
    neighborhood: 'Aguda',
    state: 'Lagos',
    propertyType: 'Mini flat',
    rent: 2800000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    image: demoPhotos.interior,
    imageAlt: 'Sample mini-flat interior with light walls and simple furnishings',
    images: listingImages('Well-kept mini flat in Surulere', demoPhotos.interior, demoPhotos.bedroom, demoPhotos.home),
    description: 'A fictional mini-flat example in Aguda, Surulere for demonstrating listing cards and search filters.',
    relevance: 5,
  },
  {
    id: 'demo-abuja-2bed',
    title: 'Modern two-bedroom flat in Gwarinpa',
    location: 'Abuja',
    neighborhood: 'Gwarinpa',
    state: 'FCT',
    propertyType: '2-bedroom flat',
    rent: 7200000,
    bedrooms: 2,
    bathrooms: 2,
    furnishing: 'Unfurnished',
    image: demoPhotos.modern,
    imageAlt: 'Sample modern two-bedroom home with an open, bright interior',
    images: listingImages('Modern two-bedroom flat in Gwarinpa', demoPhotos.modern, demoPhotos.apartment, demoPhotos.bedroom),
    description: 'A fictional two-bedroom flat example in Gwarinpa, Abuja. Property, rent, and availability are illustrative only.',
    relevance: 13,
  },
  {
    id: 'demo-abuja-self-contained',
    title: 'Self-contained home in Lokogoma',
    location: 'Abuja',
    neighborhood: 'Lokogoma',
    state: 'FCT',
    propertyType: 'Self-contained',
    rent: 2500000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Part-furnished',
    image: demoPhotos.bedroom,
    imageAlt: 'Sample studio bedroom with simple neutral decor',
    images: listingImages('Self-contained home in Lokogoma', demoPhotos.bedroom, demoPhotos.home, demoPhotos.interior),
    description: 'A fictional self-contained home example in Lokogoma, Abuja, used only as sample marketplace data.',
    relevance: 4,
  },
  {
    id: 'demo-ibadan-mini',
    title: 'Peaceful mini flat in Bodija',
    location: 'Ibadan',
    neighborhood: 'Bodija',
    state: 'Oyo',
    propertyType: 'Mini flat',
    rent: 1500000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    image: demoPhotos.home,
    imageAlt: 'Sample apartment sitting area with a calm, minimal interior',
    images: listingImages('Peaceful mini flat in Bodija', demoPhotos.home, demoPhotos.living, demoPhotos.apartment),
    description: 'A fictional mini-flat example in Bodija, Ibadan. This sample is not a real listing and has not been verified.',
    relevance: 3,
  },
  {
    id: 'demo-ibadan-2bed',
    title: 'Two-bedroom flat near the city centre',
    location: 'Ibadan',
    neighborhood: 'Jericho',
    state: 'Oyo',
    propertyType: '2-bedroom flat',
    rent: 3200000,
    bedrooms: 2,
    bathrooms: 2,
    furnishing: 'Unfurnished',
    image: demoPhotos.apartment,
    imageAlt: 'Sample two-bedroom flat living area with large windows',
    images: listingImages('Two-bedroom flat near the city centre', demoPhotos.apartment, demoPhotos.modern, demoPhotos.interior),
    description: 'A fictional two-bedroom flat example in Jericho, Ibadan, included to demonstrate rental discovery.',
    relevance: 2,
  },
  {
    id: 'demo-abeokuta-mini',
    title: 'Bright mini flat in Abeokuta',
    location: 'Abeokuta',
    neighborhood: 'Ibara',
    state: 'Ogun',
    propertyType: 'Mini flat',
    rent: 1400000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    image: demoPhotos.living,
    imageAlt: 'Sample bright apartment living area',
    images: listingImages('Bright mini flat in Abeokuta', demoPhotos.living, demoPhotos.bedroom, demoPhotos.home),
    description: 'A fictional mini-flat example in Ibara, Abeokuta. This sample is not a real rental offer and has not been verified.',
    relevance: 1,
  },
  {
    id: 'demo-osogbo-self-contained',
    title: 'Compact studio in Osogbo',
    location: 'Osogbo',
    neighborhood: 'Oke-Fia',
    state: 'Osun',
    propertyType: 'Self-contained',
    rent: 800000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    image: demoPhotos.interior,
    imageAlt: 'Sample compact studio interior',
    images: listingImages('Compact studio in Osogbo', demoPhotos.interior, demoPhotos.living, demoPhotos.modern),
    description: 'A fictional self-contained apartment example in Oke-Fia, Osogbo. This sample is for demonstration only.',
    relevance: 1,
  },
  {
    id: 'demo-akure-2bed',
    title: 'Two-bedroom flat in Akure',
    location: 'Akure',
    neighborhood: 'Alagbaka',
    state: 'Ondo',
    propertyType: '2-bedroom flat',
    rent: 2200000,
    bedrooms: 2,
    bathrooms: 2,
    furnishing: 'Unfurnished',
    image: demoPhotos.apartment,
    imageAlt: 'Sample two-bedroom apartment living area',
    images: listingImages('Two-bedroom flat in Akure', demoPhotos.apartment, demoPhotos.bedroom, demoPhotos.home),
    description: 'A fictional two-bedroom flat example in Alagbaka, Akure. This sample is not a real listing and has not been verified.',
    relevance: 1,
  },
  {
    id: 'demo-ado-ekiti-mini',
    title: 'Comfortable mini flat in Ado-Ekiti',
    location: 'Ado-Ekiti',
    neighborhood: 'Bashiri',
    state: 'Ekiti',
    propertyType: 'Mini flat',
    rent: 1100000,
    bedrooms: 1,
    bathrooms: 1,
    furnishing: 'Unfurnished',
    image: demoPhotos.home,
    imageAlt: 'Sample mini-flat interior with natural light',
    images: listingImages('Comfortable mini flat in Ado-Ekiti', demoPhotos.home, demoPhotos.interior, demoPhotos.living),
    description: 'A fictional mini-flat example in Bashiri, Ado-Ekiti. This sample is for demonstration only and has not been verified.',
    relevance: 1,
  },
];
