import type { PropertyImage, PropertyRoomType } from '../data/listings';

export function filterPropertyImages(images: PropertyImage[], roomType: PropertyRoomType | 'all') {
  return roomType === 'all' ? images : images.filter((image) => image.roomType === roomType);
}

export function movePropertyImage(images: PropertyImage[], index: number, offset: -1 | 1) {
  const destination = index + offset;
  if (index < 0 || index >= images.length || destination < 0 || destination >= images.length) return images;
  const reordered = [...images];
  [reordered[index], reordered[destination]] = [reordered[destination], reordered[index]];
  return reordered.map((image, position) => ({ ...image, position }));
}

export function setCoverPropertyImage(images: PropertyImage[], coverIndex: number) {
  if (coverIndex < 0 || coverIndex >= images.length) return images;
  const coverFirst = [...images];
  const [cover] = coverFirst.splice(coverIndex, 1);
  coverFirst.unshift(cover);
  return coverFirst.map((image, position) => ({ ...image, isCover: position === 0, position }));
}

export function wrapGalleryIndex(index: number, count: number) {
  return count ? (index + count) % count : 0;
}
