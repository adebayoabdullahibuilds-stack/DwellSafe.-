import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PropertyImage } from '../data/listings';
import { validatePropertyImageFile } from '../data/demoImageStorage';
import { filterPropertyImages, movePropertyImage, setCoverPropertyImage, wrapGalleryIndex } from './propertyGalleryLogic';

const photos: PropertyImage[] = [
  { src: 'cover.jpg', alt: 'Living room', roomType: 'living_room', label: null, position: 0, isCover: true, verified: false },
  { src: 'bedroom.jpg', alt: 'Bedroom', roomType: 'bedroom', label: 'Main bedroom', position: 1, isCover: false, verified: true },
  { src: 'kitchen.jpg', alt: 'Kitchen', roomType: 'kitchen', label: null, position: 2, isCover: false, verified: false },
];

describe('property gallery logic', () => {
  it('filters by room while retaining all photos for the all filter', () => {
    assert.deepEqual(filterPropertyImages(photos, 'bedroom'), [photos[1]]);
    assert.deepEqual(filterPropertyImages(photos, 'all'), photos);
  });

  it('reorders images and keeps position metadata in sync', () => {
    const reordered = movePropertyImage(photos, 2, -1);
    assert.deepEqual(reordered.map((image) => image.src), ['cover.jpg', 'kitchen.jpg', 'bedroom.jpg']);
    assert.deepEqual(reordered.map((image) => image.position), [0, 1, 2]);
    assert.equal(movePropertyImage(photos, 0, -1), photos);
  });

  it('promotes a selected image to cover and wraps gallery navigation safely', () => {
    const covered = setCoverPropertyImage(photos, 2);
    assert.deepEqual(covered.map((image) => image.isCover), [true, false, false]);
    assert.equal(covered[0].src, 'kitchen.jpg');
    assert.equal(wrapGalleryIndex(-1, photos.length), 2);
    assert.equal(wrapGalleryIndex(0, 0), 0);
  });

  it('rejects unsupported image types and files above the upload limit', () => {
    assert.match(validatePropertyImageFile({ type: 'image/gif', size: 1024 }) ?? '', /JPEG, PNG, or WebP/);
    assert.match(validatePropertyImageFile({ type: 'image/jpeg', size: 10 * 1024 * 1024 + 1 }) ?? '', /10 MB/);
    assert.equal(validatePropertyImageFile({ type: 'image/webp', size: 1024 }), null);
  });
});
