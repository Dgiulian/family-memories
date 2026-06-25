import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Photo } from '../types';

interface SortablePhotoProps {
  photo: Photo;
  onRemove: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
}

export function SortablePhoto({ photo, onRemove, onCaptionChange }: SortablePhotoProps) {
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
