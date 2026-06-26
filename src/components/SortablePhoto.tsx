import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Photo, PhotoAspectRatio } from '../types';
import { PHOTO_ASPECT_RATIOS } from '../types';

interface SortablePhotoProps {
  photo: Photo;
  onRemove: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
  onAspectRatioChange: (id: string, ratio: PhotoAspectRatio) => void;
  onSizeChange: (id: string, size: number) => void;
}

export function SortablePhoto({ photo, onRemove, onCaptionChange, onAspectRatioChange, onSizeChange }: SortablePhotoProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: photo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="sortable-photo">
      <div className="sortable-photo__grip" {...attributes} {...listeners}>
        <span className="sortable-photo__grip-icon">:::</span>
      </div>
      <img
        src={photo.url}
        alt={photo.name}
        className="sortable-photo__thumb"
      />
      <div className="sortable-photo__info">
        <input
          className="sortable-photo__caption"
          type="text"
          value={photo.caption}
          onChange={(e) => onCaptionChange(photo.id, e.target.value)}
          placeholder="Add caption..."
          onClick={(e) => e.stopPropagation()}
        />
        <div className="sortable-photo__controls">
          <select
            className="sortable-photo__aspect-select"
            value={photo.cropAspectRatio}
            onChange={(e) => onAspectRatioChange(photo.id, e.target.value as PhotoAspectRatio)}
            onClick={(e) => e.stopPropagation()}
            title="Crop aspect ratio"
          >
            {PHOTO_ASPECT_RATIOS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <label className="sortable-photo__size" title={`Size: ${photo.size}%`}>
            <input
              type="range"
              min={15}
              max={90}
              step={5}
              value={photo.size}
              onChange={(e) => onSizeChange(photo.id, parseInt(e.target.value, 10))}
              className="sortable-photo__size-range"
            />
          </label>
        </div>
      </div>
      <button
        className="sortable-photo__remove"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(photo.id);
        }}
        title="Remove photo"
      >
        x
      </button>
    </div>
  );
}
