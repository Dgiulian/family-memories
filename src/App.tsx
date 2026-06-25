import { useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { CollageView, type CollageViewHandle } from './components/CollageView';
import { RecordingControls } from './components/RecordingControls';
import { usePhotos } from './hooks/usePhotos';
import { useSettings } from './hooks/useSettings';
import { useRecorder } from './hooks/useRecorder';
import type { AspectRatio } from './types';
import './App.css';

function App() {
  const { photos, loading, addPhotos, removePhoto, reorderPhotos, updateCaption } = usePhotos();
  const { settings, updateSettings } = useSettings();
  const collageRef = useRef<CollageViewHandle>(null);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [scrollSpeed, setScrollSpeed] = useState(3);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const { isRecording, toggleRecording } = useRecorder({
    collageRef,
    scrollDurationPerPhoto: scrollSpeed,
    photoCount: photos.length,
    audioFile,
  });

  if (loading) {
    return (
      <div className="app-loading">
        <p>Loading your memories...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar
        photos={photos}
        settings={settings}
        onUpload={addPhotos}
        onReorder={reorderPhotos}
        onRemove={removePhoto}
        onCaptionChange={updateCaption}
        onSettingsChange={updateSettings}
        onRecord={toggleRecording}
        isRecording={isRecording}
        audioFile={audioFile}
        onAudioChange={setAudioFile}
      />
      <main className="main">
        <div className="main__toolbar">
          <RecordingControls
            aspectRatio={aspectRatio}
            onAspectRatioChange={setAspectRatio}
            scrollSpeed={scrollSpeed}
            onScrollSpeedChange={setScrollSpeed}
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
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
