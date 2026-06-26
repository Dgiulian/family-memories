import type { AspectRatio } from '../types';

interface RecordingControlsProps {
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  scrollSpeed: number;
  onScrollSpeedChange: (speed: number) => void;
  isAutoScrolling: boolean;
  onAutoScrollToggle: () => void;
  onAutoScrollRestart: () => void;
  hasPhotos: boolean;
  autoScrollOnRecord: boolean;
  onAutoScrollOnRecordChange: (value: boolean) => void;
}

const ASPECT_OPTIONS: { value: AspectRatio; label: string }[] = [
  { value: '16:9', label: '16:9 (Landscape)' },
  { value: '9:16', label: '9:16 (Portrait)' },
  { value: '1:1', label: '1:1 (Square)' },
];

export function RecordingControls({
  aspectRatio,
  onAspectRatioChange,
  scrollSpeed,
  onScrollSpeedChange,
  isAutoScrolling,
  onAutoScrollToggle,
  onAutoScrollRestart,
  hasPhotos,
  autoScrollOnRecord,
  onAutoScrollOnRecordChange,
}: RecordingControlsProps) {
  return (
    <div className="recording-controls">
      <div className="recording-controls__autoscroll">
        <button
          className={`recording-controls__play-btn ${isAutoScrolling ? 'recording-controls__play-btn--active' : ''}`}
          onClick={onAutoScrollToggle}
          disabled={!hasPhotos}
          title={isAutoScrolling ? 'Pause auto-scroll' : 'Preview auto-scroll'}
        >
          {isAutoScrolling ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <rect x="2" y="1" width="3.5" height="12" rx="1" />
              <rect x="8.5" y="1" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <polygon points="2,1 13,7 2,13" />
            </svg>
          )}
        </button>
        <button
          className="recording-controls__restart-btn"
          onClick={onAutoScrollRestart}
          disabled={!hasPhotos}
          title="Restart from beginning"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M7 1.5a5.5 5.5 0 1 0 5.5 5.5h-1.5A4 4 0 1 1 7 3V5.5L10.5 2.5 7 -0.5V1.5z" />
          </svg>
        </button>
        <span className="recording-controls__label">
          {isAutoScrolling ? 'Playing' : 'Preview'}
        </span>
      </div>

      <div className="recording-controls__divider" />

      <div className="recording-controls__field">
        <label className="recording-controls__label">Aspect Ratio</label>
        <select
          className="recording-controls__select"
          value={aspectRatio}
          onChange={(e) => onAspectRatioChange(e.target.value as AspectRatio)}
        >
          {ASPECT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <div className="recording-controls__field">
        <label className="recording-controls__label">
          Speed: {scrollSpeed}s per photo
        </label>
        <input
          className="recording-controls__range"
          type="range"
          min={1}
          max={8}
          step={0.5}
          value={scrollSpeed}
          onChange={(e) => onScrollSpeedChange(parseFloat(e.target.value))}
        />
      </div>

      <div className="recording-controls__divider" />

      <label className="recording-controls__toggle" title="When enabled, recording automatically scrolls through all photos. When disabled, you scroll manually during recording.">
        <input
          type="checkbox"
          checked={autoScrollOnRecord}
          onChange={(e) => onAutoScrollOnRecordChange(e.target.checked)}
          className="recording-controls__toggle-input"
        />
        <span className="recording-controls__toggle-switch" />
        <span className="recording-controls__label">Auto-scroll on record</span>
      </label>
    </div>
  );
}
