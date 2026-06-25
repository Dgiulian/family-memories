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
  zIndex: number;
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
