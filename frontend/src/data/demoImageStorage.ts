import type { PropertyImage, PropertyRoomType } from './listings';

const databaseName = 'dwellsafe-demo-property-images';
const storeName = 'images';
const localImagePrefix = 'dwellsafe-local-image:';
export const MAX_PROPERTY_IMAGES = 20;
export const MAX_IMAGE_FILE_SIZE = 10 * 1024 * 1024;
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

type StoredImage = {
  id: string;
  full: Blob;
  thumbnail: Blob;
};

export function validatePropertyImageFile(file: Pick<File, 'type' | 'size'>) {
  if (!allowedImageTypes.has(file.type)) return 'Choose a JPEG, PNG, or WebP image.';
  if (file.size <= 0 || file.size > MAX_IMAGE_FILE_SIZE) return 'Each photo must be smaller than 10 MB.';
  return null;
}

function openDatabase() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('This browser does not support local photo storage.'));
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open local photo storage.'));
  });
}

async function storeImage(image: StoredImage) {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    transaction.objectStore(storeName).put(image);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not save this photo locally.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Photo storage was interrupted.'));
  }).finally(() => database.close());
}

async function readImage(id: string) {
  const database = await openDatabase();
  return new Promise<StoredImage | undefined>((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const request = transaction.objectStore(storeName).get(id);
    request.onsuccess = () => resolve(request.result as StoredImage | undefined);
    request.onerror = () => reject(request.error ?? new Error('Could not read the locally saved photo.'));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => database.close();
  });
}

function canvasBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('The browser could not compress this photo.'));
    }, 'image/jpeg', 0.8);
  });
}

async function compressToBlob(bitmap: ImageBitmap, maximumEdge: number) {
  const scale = Math.min(1, maximumEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('The browser could not prepare this photo for upload.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvasBlob(canvas);
}

export async function createLocalPropertyImage(
  file: File,
  details: { roomType?: PropertyRoomType; label?: string | null; position?: number; isCover?: boolean } = {},
): Promise<PropertyImage> {
  const validationError = validatePropertyImageFile(file);
  if (validationError) throw new Error(validationError);
  const bitmap = await createImageBitmap(file);
  try {
    const full = await compressToBlob(bitmap, 1600);
    const thumbnail = await compressToBlob(bitmap, 400);
    const id = crypto.randomUUID();
    await storeImage({ id, full, thumbnail });
    return {
      id,
      src: `${localImagePrefix}${id}:full`,
      thumbSrc: `${localImagePrefix}${id}:thumbnail`,
      alt: details.label?.trim() || 'Property photo',
      roomType: details.roomType ?? 'other',
      label: details.label?.trim() || null,
      position: details.position ?? 0,
      isCover: details.isCover ?? false,
      verified: false,
    };
  } finally {
    bitmap.close();
  }
}

export async function resolveDemoImageSource(source: string) {
  if (!source.startsWith(localImagePrefix)) return source;
  const reference = source.slice(localImagePrefix.length).split(':');
  const id = reference[0];
  const variant = reference[1];
  if (!id || (variant !== 'full' && variant !== 'thumbnail')) {
    throw new Error('This local photo reference is invalid.');
  }
  const stored = await readImage(id);
  const blob = variant === 'full' ? stored?.full : stored?.thumbnail;
  if (!blob) throw new Error('This locally saved photo is unavailable.');
  return URL.createObjectURL(blob);
}

export async function deleteLocalPropertyImage(source: string) {
  if (!source.startsWith(localImagePrefix)) return;
  const id = source.slice(localImagePrefix.length).split(':')[0];
  if (!id) return;
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    transaction.objectStore(storeName).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not delete the local photo.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Photo deletion was interrupted.'));
  }).finally(() => database.close());
}
