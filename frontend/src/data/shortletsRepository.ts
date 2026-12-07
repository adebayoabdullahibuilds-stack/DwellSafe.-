import { shortletDemoProperties } from './shortletsDemo';
import type { ShortletProperty } from './shortlets';

export async function loadShortletProperties(): Promise<ShortletProperty[]> {
  return shortletDemoProperties;
}

export async function loadShortletProperty(id: string): Promise<ShortletProperty | null> {
  return shortletDemoProperties.find((property) => property.id === id) ?? null;
}
