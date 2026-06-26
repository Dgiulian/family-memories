import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortablePhoto } from './SortablePhoto';
import { PhotoUpload } from './PhotoUpload';
import type { Photo, ProjectSettings, PhotoAspectRatio } from '../types';

interface SidebarProps {
  photos: Photo[];
  settings: ProjectSettings;
  onUpload: (files: File[]) => void;
  onReorder: (photos: Photo[]) => void;
  onRemove: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
  onAspectRatioChange: (id: string, ratio: PhotoAspectRatio) => void;
  onSizeChange: (id: string, size: number) => void;
  onSettingsChange: (updates: Partial<ProjectSettings>) => void;
  onRecord: () => void;
  isRecording: boolean;
  audioFile: File | null;
  onAudioChange: (file: File | null) => void;
}

export function Sidebar({
  photos,
  settings,
  onUpload,
  onReorder,
  onRemove,
  onCaptionChange,
  onAspectRatioChange,
  onSizeChange,
  onSettingsChange,
  onRecord,
  isRecording,
  audioFile,
  onAudioChange,
}: SidebarProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const sortedPhotos = [...photos].sort((a, b) => a.order - b.order);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sortedPhotos.findIndex((p) => p.id === active.id);
      const newIndex = sortedPhotos.findIndex((p) => p.id === over.id);
      const reordered = arrayMove(sortedPhotos, oldIndex, newIndex);
      onReorder(reordered);
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <h1 className="sidebar__title">Family Memories</h1>
      </div>

      <div className="sidebar__section">
        <h3 className="sidebar__section-title">Title Screen</h3>
        <input
          className="sidebar__input"
          type="text"
          value={settings.title}
          onChange={(e) => onSettingsChange({ title: e.target.value })}
          placeholder="Video title..."
        />
      </div>

      <div className="sidebar__section">
        <h3 className="sidebar__section-title">Outro Screen</h3>
        <input
          className="sidebar__input"
          type="text"
          value={settings.outroText}
          onChange={(e) => onSettingsChange({ outroText: e.target.value })}
          placeholder="Outro text..."
        />
      </div>

      <div className="sidebar__section">
        <h3 className="sidebar__section-title">
          Photos ({photos.length})
        </h3>
        <PhotoUpload onUpload={onUpload} />
      </div>

      {photos.length > 0 && (
        <div className="sidebar__photos">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={[...photos].sort((a, b) => a.order - b.order).map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              {[...photos].sort((a, b) => a.order - b.order).map((photo) => (
                <SortablePhoto
                  key={photo.id}
                  photo={photo}
                  onRemove={onRemove}
                  onCaptionChange={onCaptionChange}
                  onAspectRatioChange={onAspectRatioChange}
                  onSizeChange={onSizeChange}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}

      <div className="sidebar__section">
        <h3 className="sidebar__section-title">Background Music</h3>
        <label className="sidebar__audio-label">
          {audioFile ? audioFile.name : 'Choose audio file...'}
          <input
            type="file"
            accept="audio/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              onAudioChange(file);
            }}
          />
        </label>
        {audioFile && (
          <button
            className="sidebar__btn sidebar__btn--small"
            onClick={() => onAudioChange(null)}
          >
            Remove audio
          </button>
        )}
      </div>

      <div className="sidebar__section sidebar__section--record">
        <button
          className={`sidebar__btn sidebar__btn--record ${isRecording ? 'sidebar__btn--recording' : ''}`}
          onClick={onRecord}
          disabled={photos.length === 0}
        >
          {isRecording ? 'Stop Recording' : 'Record Video'}
        </button>
      </div>
    </aside>
  );
}
