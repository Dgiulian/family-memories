export type PhotoAspectRatio = 'original' | '16:9' | '9:16' | '1:1' | '4:3' | '3:4';

export const PHOTO_ASPECT_RATIOS: { value: PhotoAspectRatio; label: string; ratio: number | null }[] = [
  { value: 'original', label: 'Original', ratio: null },
  { value: '16:9', label: '16:9', ratio: 16 / 9 },
  { value: '9:16', label: '9:16', ratio: 9 / 16 },
  { value: '1:1', label: '1:1', ratio: 1 },
  { value: '4:3', label: '4:3', ratio: 4 / 3 },
  { value: '3:4', label: '3:4', ratio: 3 / 4 },
];

/** Get the numeric ratio for a PhotoAspectRatio (null = use image's native ratio) */
export function getPhotoRatioValue(ar: PhotoAspectRatio): number | null {
  return PHOTO_ASPECT_RATIOS.find((r) => r.value === ar)?.ratio ?? null;
}

export interface Photo {
  id: string;
  name: string;
  blob: Blob;
  url: string; // object URL for rendering
  caption: string;
  order: number;
  // Collage layout properties (randomized on creation, editable later)
  rotation: number; // degrees, e.g. -8 to 8
  scale: number; // e.g. 0.7 to 1.3
  offsetY: number; // vertical offset in the collage, percentage -30 to 30
  offsetX: number; // horizontal offset in the collage, percentage -30 to 30
  zIndex: number;
  cropAspectRatio: PhotoAspectRatio;
  /** Display size as percentage of viewport height (25–100). Controls how large the photo appears. */
  size: number;
}

export interface ProjectSettings {
  title: string;
  outroText: string;
  titleFontSize: number;
  outroFontSize: number;
}

export type AspectRatio = '16:9' | '9:16' | '1:1';

export interface RecordingConfig {
  aspectRatio: AspectRatio;
  scrollDurationPerPhoto: number; // seconds per photo
  audioFile: File | null;
}

export const ASPECT_RATIO_DIMENSIONS: Record<AspectRatio, { width: number; height: number }> = {
  '16:9': { width: 1920, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1080, height: 1080 },
};
