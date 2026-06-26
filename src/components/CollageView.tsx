import { useRef, forwardRef, useImperativeHandle } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { Photo, ProjectSettings } from '../types';
import { getPhotoRatioValue } from '../types';

interface CollageViewProps {
  photos: Photo[];
  settings: ProjectSettings;
  selectedPhotoId: string | null;
  onSelectPhoto: (id: string | null) => void;
  onOffsetYChange: (id: string, offsetY: number) => void;
  onOffsetXChange: (id: string, offsetX: number) => void;
  onSizeChange: (id: string, size: number) => void;
}

export interface CollageViewHandle {
  getContainer: () => HTMLDivElement | null;
  getScrollContainer: () => HTMLDivElement | null;
  scrollTo: (position: number) => void;
  getScrollWidth: () => number;
  getClientWidth: () => number;
}

export const CollageView = forwardRef<CollageViewHandle, CollageViewProps>(
  function CollageView(
    { photos, settings, selectedPhotoId, onSelectPhoto, onOffsetYChange, onOffsetXChange, onSizeChange },
    ref
  ) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);

    const selectedPhoto = photos.find((p) => p.id === selectedPhotoId);

    useImperativeHandle(ref, () => ({
      getContainer: () => innerRef.current,
      getScrollContainer: () => scrollContainerRef.current,
      scrollTo: (position: number) => {
        scrollContainerRef.current?.scrollTo({ left: position, behavior: 'instant' });
      },
      getScrollWidth: () => scrollContainerRef.current?.scrollWidth ?? 0,
      getClientWidth: () => scrollContainerRef.current?.clientWidth ?? 0,
    }));

    return (
      <div className="collage-wrapper" ref={scrollContainerRef}>
        <div className="collage" ref={innerRef}>
          {/* Title screen */}
          <div className="collage__slide collage__slide--title">
            <motion.h1
              className="collage__title-text"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              viewport={{ root: scrollContainerRef, once: false, amount: 0.5 }}
              style={{ fontSize: settings.titleFontSize }}
            >
              {settings.title}
            </motion.h1>
          </div>

          {/* Photos */}
          {[...photos].sort((a, b) => a.order - b.order).map((photo, index) => (
            <CollagePhoto
              key={photo.id}
              photo={photo}
              index={index}
              scrollContainerRef={scrollContainerRef}
              isSelected={photo.id === selectedPhotoId}
              onSelect={() => onSelectPhoto(photo.id === selectedPhotoId ? null : photo.id)}
            />
          ))}

          {/* Outro screen */}
          <div className="collage__slide collage__slide--outro">
            <motion.p
              className="collage__outro-text"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              viewport={{ root: scrollContainerRef, once: false, amount: 0.5 }}
              style={{ fontSize: settings.outroFontSize }}
            >
              {settings.outroText}
            </motion.p>
          </div>
        </div>

        {/* Floating controls panel */}
        {selectedPhoto && (
          <div className="photo-controls">
            <button
              className="photo-controls__close"
              onClick={() => onSelectPhoto(null)}
            >
              ×
            </button>
            <div className="photo-controls__title">Adjust Photo</div>
            <div className="photo-controls__row">
              <label>Vertical</label>
              <input
                type="range"
                min={-30}
                max={30}
                step={1}
                value={selectedPhoto.offsetY}
                onChange={(e) => onOffsetYChange(selectedPhoto.id, parseInt(e.target.value, 10))}
                className="photo-controls__range"
              />
              <span className="photo-controls__value">{selectedPhoto.offsetY}%</span>
            </div>
            <div className="photo-controls__row">
              <label>Horizontal</label>
              <input
                type="range"
                min={-30}
                max={30}
                step={1}
                value={selectedPhoto.offsetX}
                onChange={(e) => onOffsetXChange(selectedPhoto.id, parseInt(e.target.value, 10))}
                className="photo-controls__range"
              />
              <span className="photo-controls__value">{selectedPhoto.offsetX}%</span>
            </div>
            <div className="photo-controls__row">
              <label>Size</label>
              <input
                type="range"
                min={15}
                max={90}
                step={5}
                value={selectedPhoto.size}
                onChange={(e) => onSizeChange(selectedPhoto.id, parseInt(e.target.value, 10))}
                className="photo-controls__range"
              />
              <span className="photo-controls__value">{selectedPhoto.size}%</span>
            </div>
          </div>
        )}
      </div>
    );
  }
);

function CollagePhoto({
  photo,
  index,
  scrollContainerRef,
  isSelected,
  onSelect,
}: {
  photo: Photo;
  index: number;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const { scrollXProgress } = useScroll({
    target: cardRef,
    container: scrollContainerRef,
    offset: ['start end', 'end start'],
  });

  const parallaxY = useTransform(
    scrollXProgress,
    [0, 1],
    index % 2 === 0 ? [-20, 20] : [20, -20]
  );

  return (
    <motion.div
      ref={cardRef}
      className={`collage-photo ${isSelected ? 'collage-photo--selected' : ''}`}
      style={{
        width: `${photo.size}vh`,
        rotate: photo.rotation,
        scale: photo.scale,
        y: parallaxY,
        zIndex: photo.zIndex,
        marginTop: `${photo.offsetY}%`,
        marginLeft: `${photo.offsetX}%`,
      }}
      initial={{ opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: photo.scale }}
      transition={{
        duration: 0.6,
        ease: 'easeOut',
        delay: (index % 3) * 0.1,
      }}
      viewport={{
        root: scrollContainerRef,
        once: false,
        amount: 0.2,
      }}
      onClick={onSelect}
    >
      <div
        className="collage-photo__frame"
        style={
          getPhotoRatioValue(photo.cropAspectRatio) != null
            ? { aspectRatio: `${getPhotoRatioValue(photo.cropAspectRatio)}` }
            : undefined
        }
      >
        <img src={photo.url} alt={photo.caption || photo.name} />
      </div>
      {photo.caption && (
        <motion.p
          className="collage-photo__caption"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          viewport={{ root: scrollContainerRef, once: false, amount: 0.5 }}
        >
          {photo.caption}
        </motion.p>
      )}
    </motion.div>
  );
}
