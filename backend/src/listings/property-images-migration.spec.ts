import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('property image migration', () => {
  const migration = readFileSync(
    join(__dirname, '../../prisma/migrations/20261205010700_property_images/migration.sql'),
    'utf8',
  );

  it('creates room-tagged property images with backward-compatible defaults', () => {
    expect(migration).toContain('CREATE TABLE "property_images"');
    expect(migration).toContain('"thumb_url" TEXT NOT NULL');
    expect(migration).toContain('"verified" BOOLEAN NOT NULL DEFAULT false');
    expect(migration).toContain('ON DELETE CASCADE ON UPDATE CASCADE');
  });

  it('copies a legacy listing image as the unverified cover when that column exists', () => {
    expect(migration).toContain("table_name = 'PropertyListing'");
    expect(migration).toContain("column_name = 'image'");
    expect(migration).toContain('FROM "PropertyListing"');
    expect(migration).toMatch(/TRUE,\s+FALSE,/);
    expect(migration).toContain('COALESCE("createdAt", CURRENT_TIMESTAMP)');
  });
});
