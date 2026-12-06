import { useState, type ChangeEvent } from 'react';
import { createLocalPropertyImage, deleteLocalPropertyImage, MAX_PROPERTY_IMAGES, validatePropertyImageFile } from '../data/demoImageStorage';
import { propertyRoomTypes, type PropertyImage } from '../data/listings';
import { movePropertyImage, setCoverPropertyImage } from './propertyGalleryLogic';
import { DemoImage } from './DemoImage';

export function PropertyImageManager({
  images,
  onChange,
}: {
  images: PropertyImage[];
  onChange: (images: PropertyImage[]) => void;
}) {
  const [message, setMessage] = useState('');
  const remainingSlots = MAX_PROPERTY_IMAGES - images.length;

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;
    const selected = files.slice(0, remainingSlots);
    const errors = files.length > remainingSlots
      ? [`You can add up to ${MAX_PROPERTY_IMAGES} photos per property.`]
      : [];
    const validFiles = selected.filter((file) => {
      const error = validatePropertyImageFile(file);
      if (error) errors.push(`${file.name}: ${error}`);
      return !error;
    });
    const added: PropertyImage[] = [];
    try {
      for (const file of validFiles) {
        added.push(await createLocalPropertyImage(file, {
          position: images.length + added.length,
          isCover: images.length === 0 && added.length === 0,
        }));
      }
      if (added.length) {
        onChange([...images, ...added]);
      }
      setMessage(errors.length ? errors.join(' ') : `${added.length} photo${added.length === 1 ? '' : 's'} added.`);
    } catch (error) {
      const cleanup = await Promise.allSettled(added.map((image) => deleteLocalPropertyImage(image.src)));
      const cleanupFailed = cleanup.some((result) => result.status === 'rejected');
      const failure = error instanceof Error ? error.message : 'Could not process the selected photos.';
      setMessage(cleanupFailed ? `${failure} Some temporary photo data could not be removed.` : failure);
    }
  };

  const updateImage = (index: number, patch: Partial<PropertyImage>) => {
    onChange(images.map((image, imageIndex) => imageIndex === index
      ? { ...image, ...patch, alt: patch.label?.trim() || image.alt }
      : image));
  };

  const removeImage = async (index: number) => {
    const image = images[index];
    try {
      await deleteLocalPropertyImage(image.src);
      const remaining = images.filter((_, imageIndex) => imageIndex !== index);
      if (image.isCover && remaining.length) {
        remaining[0] = { ...remaining[0], isCover: true };
      }
      onChange(remaining.map((item, position) => ({ ...item, position })));
      setMessage('Photo removed.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not remove this photo.');
    }
  };

  return (
    <div className="property-image-manager">
      <label className="photo-upload-label">
        Add property photos ({images.length}/{MAX_PROPERTY_IMAGES})
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={remainingSlots <= 0}
          onChange={handleUpload}
        />
      </label>
      <p className="field-hint">JPEG, PNG, or WebP; up to 10 MB per photo. Photos are compressed in this browser (1600 px maximum edge; 400 px thumbnails).</p>
      {message && <p className="photo-manager-message" role="status">{message}</p>}
      {images.length ? (
        <div className="property-image-manager-list">
          {images.map((image, index) => (
            <article className="property-image-manager-item" key={image.id ?? image.src}>
              <DemoImage src={image.thumbSrc ?? image.src} alt="" loading="lazy" />
              <div className="property-image-manager-fields">
                <label>Room
                  <select value={image.roomType} onChange={(event) => updateImage(index, { roomType: event.target.value as PropertyImage['roomType'] })}>
                    {propertyRoomTypes.map((room) => <option key={room.value} value={room.value}>{room.label}</option>)}
                  </select>
                </label>
                <label>Optional label
                  <input value={image.label ?? ''} maxLength={200} onChange={(event) => updateImage(index, { label: event.target.value })} placeholder="e.g. Main bedroom" />
                </label>
                <div className="dashboard-actions photo-manager-actions">
                  <button type="button" className="button button-outline" disabled={index === 0 || images[index - 1]?.isCover} onClick={() => onChange(movePropertyImage(images, index, -1))} aria-label={`Move photo ${index + 1} up`}>Move up</button>
                  <button type="button" className="button button-outline" disabled={index === images.length - 1 || image.isCover} onClick={() => onChange(movePropertyImage(images, index, 1))} aria-label={`Move photo ${index + 1} down`}>Move down</button>
                  <button type="button" className="button button-outline" disabled={image.isCover} onClick={() => onChange(setCoverPropertyImage(images, index))}>Set as cover</button>
                  <button type="button" className="button button-outline" onClick={() => void removeImage(index)}>Delete</button>
                </div>
                {image.isCover && <span className="photo-cover-label">Cover photo</span>}
              </div>
            </article>
          ))}
        </div>
      ) : <p className="dashboard-empty">No photos yet. Add up to {MAX_PROPERTY_IMAGES} images.</p>}
    </div>
  );
}
