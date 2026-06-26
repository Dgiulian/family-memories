import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Photo, PhotoAspectRatio } from '../types';
import { savePhoto, loadPhotos, deletePhoto, updatePhoto } from '../utils/storage';
import { randomCollageProps } from '../utils/collage';

export function usePhotos() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  // Load photos from IndexedDB on mount
  useEffect(() => {
    loadPhotos().then((loaded) => {
      setPhotos(loaded);
      setLoading(false);
    });
  }, []);

  const addPhotos = useCallback(async (files: File[]) => {
    const newPhotos: Photo[] = [];
    const startOrder = photos.length;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const blob = new Blob([await file.arrayBuffer()], { type: file.type });
      const collageProps = randomCollageProps();
      const photo: Photo = {
        id: uuidv4(),
        name: file.name,
        blob,
        url: URL.createObjectURL(blob),
        caption: '',
        order: startOrder + i,
        cropAspectRatio: 'original',
        ...collageProps,
      };
      newPhotos.push(photo);
      await savePhoto(photo);
    }

    setPhotos((prev) => [...prev, ...newPhotos]);
  }, [photos.length]);

  const removePhoto = useCallback(async (id: string) => {
    const photo = photos.find((p) => p.id === id);
    if (photo) {
      URL.revokeObjectURL(photo.url);
    }
    await deletePhoto(id);
    setPhotos((prev) => {
      const filtered = prev.filter((p) => p.id !== id);
      // Re-order remaining photos
      const reordered = filtered.map((p, i) => ({ ...p, order: i }));
      // Persist new order
      reordered.forEach((p) => updatePhoto(p));
      return reordered;
    });
  }, [photos]);

  const reorderPhotos = useCallback(async (reorderedPhotos: Photo[]) => {
    const updated = reorderedPhotos.map((p, i) => ({ ...p, order: i }));
    setPhotos(updated);
    for (const p of updated) {
      await updatePhoto(p);
    }
  }, []);

  const updateCaption = useCallback(async (id: string, caption: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, caption } : p))
    );
    const photo = photos.find((p) => p.id === id);
    if (photo) {
      await updatePhoto({ ...photo, caption });
    }
  }, [photos]);

  const updatePhotoAspectRatio = useCallback(async (id: string, cropAspectRatio: PhotoAspectRatio) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, cropAspectRatio } : p))
    );
    const photo = photos.find((p) => p.id === id);
    if (photo) {
      await updatePhoto({ ...photo, cropAspectRatio });
    }
  }, [photos]);

  const updatePhotoSize = useCallback(async (id: string, size: number) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, size } : p))
    );
    const photo = photos.find((p) => p.id === id);
    if (photo) {
      await updatePhoto({ ...photo, size });
    }
  }, [photos]);

  const updatePhotoOffsetY = useCallback(async (id: string, offsetY: number) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, offsetY } : p))
    );
    const photo = photos.find((p) => p.id === id);
    if (photo) {
      await updatePhoto({ ...photo, offsetY });
    }
  }, [photos]);

  const updatePhotoOffsetX = useCallback(async (id: string, offsetX: number) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, offsetX } : p))
    );
    const photo = photos.find((p) => p.id === id);
    if (photo) {
      await updatePhoto({ ...photo, offsetX });
    }
  }, [photos]);

  return {
    photos,
    loading,
    addPhotos,
    removePhoto,
    reorderPhotos,
    updateCaption,
    updatePhotoAspectRatio,
    updatePhotoSize,
    updatePhotoOffsetY,
    updatePhotoOffsetX,
  };
}
