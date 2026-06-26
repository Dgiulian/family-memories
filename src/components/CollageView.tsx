import { useRef, forwardRef, useImperativeHandle } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { Photo, ProjectSettings } from '../types';
import { getPhotoRatioValue } from '../types';

interface CollageViewProps {
  photos: Photo[];
  settings: ProjectSettings;
}

export interface CollageViewHandle {
  getContainer: () => HTMLDivElement | null;
  getScrollContainer: () => HTMLDivElement | null;
  scrollTo: (position: number) => void;
  getScrollWidth: () => number;
  getClientWidth: () => number;
}

export const CollageView = forwardRef<CollageViewHandle, CollageViewProps>(
  function CollageView({ photos, settings }, ref) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);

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
          {photos.map((photo, index) => (
            <CollagePhoto
              key={photo.id}
              photo={photo}
              index={index}
              total={photos.length}
              scrollContainerRef={scrollContainerRef}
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
      </div>
    );
  }
);

function CollagePhoto({
  photo,
  index,
  total,
  scrollContainerRef,
}: {
  photo: Photo;
  index: number;
  total: number;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Parallax: use scroll position relative to each card
  const { scrollXProgress } = useScroll({
    target: cardRef,
    container: scrollContainerRef,
    offset: ['start end', 'end start'],
  });

  // Parallax depth — alternate direction based on index
  const parallaxY = useTransform(
    scrollXProgress,
    [0, 1],
    index % 2 === 0 ? [-20, 20] : [20, -20]
  );

  // Determine size class based on pattern
  const sizeClasses = ['collage-photo--large', 'collage-photo--medium', 'collage-photo--small'];
  const sizeClass = sizeClasses[index % 3];

  return (
    <motion.div
      ref={cardRef}
      className={`collage-photo ${sizeClass}`}
      style={{
        rotate: photo.rotation,
        scale: photo.scale,
        y: parallaxY,
        zIndex: photo.zIndex,
        marginTop: `${photo.offsetY}%`,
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
