import { useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { CollageView, type CollageViewHandle } from './components/CollageView';
import { RecordingControls } from './components/RecordingControls';
import { usePhotos } from './hooks/usePhotos';
import { useSettings } from './hooks/useSettings';
import { useRecorder } from './hooks/useRecorder';
import { useAutoScroll } from './hooks/useAutoScroll';
import type { AspectRatio } from './types';
import './App.css';

function App() {
  const { photos, loading, addPhotos, removePhoto, reorderPhotos, updateCaption, updatePhotoAspectRatio, updatePhotoSize, updatePhotoOffsetY, updatePhotoOffsetX } = usePhotos();
  const { settings, updateSettings } = useSettings();
  const collageRef = useRef<CollageViewHandle>(null);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [scrollSpeed, setScrollSpeed] = useState(3);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [autoScrollOnRecord, setAutoScrollOnRecord] = useState(true);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);

  const { isRecording, toggleRecording } = useRecorder({
    collageRef,
    scrollDurationPerPhoto: scrollSpeed,
    photos,
    settings,
    audioFile,
    autoScrollOnRecord,
    aspectRatio,
  });

  const { isPlaying: isAutoScrolling, toggle: toggleAutoScroll, restart: restartAutoScroll, stop: stopAutoScroll } = useAutoScroll({
    collageRef,
    secondsPerPhoto: scrollSpeed,
    photoCount: photos.length,
  });

  if (loading) {
    return (
      <div className="app-loading">
        <p>Loading your memories...</p>
      </div>
    );
  }

  return (
    <div className={`app ${isRecording ? 'app--recording' : ''}`}>
      <Sidebar
        photos={photos}
        settings={settings}
        onUpload={addPhotos}
        onReorder={reorderPhotos}
        onRemove={removePhoto}
        onCaptionChange={updateCaption}
        onAspectRatioChange={updatePhotoAspectRatio}
        onSizeChange={updatePhotoSize}
        onSettingsChange={updateSettings}
        onRecord={() => { stopAutoScroll(); toggleRecording(); }}
        isRecording={isRecording}
        audioFile={audioFile}
        onAudioChange={setAudioFile}
      />
      <main className="main">
        <div className={`main__toolbar ${isRecording ? 'main__toolbar--hidden' : ''}`}>
          <RecordingControls
            aspectRatio={aspectRatio}
            onAspectRatioChange={setAspectRatio}
            scrollSpeed={scrollSpeed}
            onScrollSpeedChange={setScrollSpeed}
            isAutoScrolling={isAutoScrolling}
            onAutoScrollToggle={toggleAutoScroll}
            onAutoScrollRestart={restartAutoScroll}
            hasPhotos={photos.length > 0}
            autoScrollOnRecord={autoScrollOnRecord}
            onAutoScrollOnRecordChange={setAutoScrollOnRecord}
          />
        </div>
        <div className="main__canvas">
          {photos.length === 0 ? (
            <div className="main__empty">
              <h2>Add photos to get started</h2>
              <p>Upload your family photos using the sidebar to create your memory video.</p>
            </div>
          ) : (
            <CollageView
              ref={collageRef}
              photos={photos}
              settings={settings}
              selectedPhotoId={selectedPhotoId}
              onSelectPhoto={setSelectedPhotoId}
              onOffsetYChange={updatePhotoOffsetY}
              onOffsetXChange={updatePhotoOffsetX}
              onSizeChange={updatePhotoSize}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
