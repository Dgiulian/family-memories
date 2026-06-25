import type { AspectRatio } from '../types';

interface RecordingControlsProps {
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  scrollSpeed: number;
  onScrollSpeedChange: (speed: number) => void;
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
}: RecordingControlsProps) {
  return (
    <div className="recording-controls">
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
    </div>
  );
}
