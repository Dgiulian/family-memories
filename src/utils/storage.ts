import localforage from 'localforage';
import type { Photo, ProjectSettings } from '../types';

const photosStore = localforage.createInstance({
  name: 'family-memories',
  storeName: 'photos',
});

const settingsStore = localforage.createInstance({
  name: 'family-memories',
  storeName: 'settings',
});

// --- Photos ---

export async function savePhoto(photo: Omit<Photo, 'url'>): Promise<void> {
  await photosStore.setItem(photo.id, {
    id: photo.id,
    name: photo.name,
    blob: photo.blob,
    caption: photo.caption,
    order: photo.order,
    rotation: photo.rotation,
    scale: photo.scale,
    offsetY: photo.offsetY,
    offsetX: photo.offsetX,
    zIndex: photo.zIndex,
    cropAspectRatio: photo.cropAspectRatio,
    size: photo.size,
  });
}

export async function loadPhotos(): Promise<Photo[]> {
  const photos: Photo[] = [];
  await photosStore.iterate((value: unknown) => {
    const stored = value as Omit<Photo, 'url'>;
    photos.push({
      ...stored,
      // Backwards compat: older photos may not have these fields
      cropAspectRatio: stored.cropAspectRatio ?? 'original',
      size: stored.size ?? 50,
      offsetX: stored.offsetX ?? 0,
      url: URL.createObjectURL(stored.blob),
    });
  });
  return photos.sort((a, b) => a.order - b.order);
}

export async function deletePhoto(id: string): Promise<void> {
  await photosStore.removeItem(id);
}

export async function updatePhoto(photo: Omit<Photo, 'url'>): Promise<void> {
  await photosStore.setItem(photo.id, {
    id: photo.id,
    name: photo.name,
    blob: photo.blob,
    caption: photo.caption,
    order: photo.order,
    rotation: photo.rotation,
    scale: photo.scale,
    offsetY: photo.offsetY,
    offsetX: photo.offsetX,
    zIndex: photo.zIndex,
    cropAspectRatio: photo.cropAspectRatio,
    size: photo.size,
  });
}

export async function clearAllPhotos(): Promise<void> {
  await photosStore.clear();
}

// --- Settings ---

const DEFAULT_SETTINGS: ProjectSettings = {
  title: 'Our Family Memories',
  outroText: 'Made with love',
  titleFontSize: 64,
  outroFontSize: 48,
};

export async function loadSettings(): Promise<ProjectSettings> {
  const settings = await settingsStore.getItem<ProjectSettings>('project-settings');
  return settings ?? DEFAULT_SETTINGS;
}

export async function saveSettings(settings: ProjectSettings): Promise<void> {
  await settingsStore.setItem('project-settings', settings);
}
