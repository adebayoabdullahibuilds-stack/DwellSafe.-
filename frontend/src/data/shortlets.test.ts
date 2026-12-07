import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createDefaultShortletFilters,
  filterShortlets,
  parseShortletFilters,
  serializeShortletFilters,
} from './shortlets';
import { shortletDemoProperties } from './shortletsDemo';

test('shortlet filters match location, capacity, nightly price, type, and all selected amenities', () => {
  const filters = {
    ...createDefaultShortletFilters(),
    location: 'Lekki',
    guests: 3,
    maxPrice: '100000',
    propertyType: 'Apartment',
    amenities: ['Kitchen', 'Wi-Fi'],
  };

  assert.deepEqual(
    filterShortlets(shortletDemoProperties, filters).map((property) => property.id),
    ['lagos-lekki-coastal-apartment'],
  );
});

test('shortlet sorting orders a copy and supports newest first', () => {
  const originalIds = shortletDemoProperties.map((property) => property.id);
  const newest = filterShortlets(shortletDemoProperties, {
    ...createDefaultShortletFilters(),
    sort: 'newest',
  });

  assert.equal(newest[0].id, 'abuja-maitama-quiet-suite');
  assert.deepEqual(shortletDemoProperties.map((property) => property.id), originalIds);
});

test('shortlet filters round-trip repeated amenities and ignore invalid guests or sort values', () => {
  const filters = {
    ...createDefaultShortletFilters(),
    location: 'Lekki',
    guests: 4,
    checkIn: '2026-12-12',
    checkOut: '2026-12-15',
    amenities: ['Kitchen', 'Wi-Fi'],
    sort: 'price-low' as const,
  };
  const parsed = parseShortletFilters(`?${serializeShortletFilters(filters)}`);

  assert.deepEqual(parsed, filters);
  assert.equal(parseShortletFilters('?guests=-4&sort=unknown').guests, 2);
  assert.equal(parseShortletFilters('?guests=-4&sort=unknown').sort, 'recommended');
});
