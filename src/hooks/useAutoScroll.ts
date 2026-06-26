import { useState, useRef, useCallback, useEffect } from 'react';
import type { CollageViewHandle } from '../components/CollageView';

interface UseAutoScrollOptions {
  collageRef: React.RefObject<CollageViewHandle | null>;
  /** Seconds each photo gets on screen */
  secondsPerPhoto: number;
  photoCount: number;
}

export function useAutoScroll({
  collageRef,
  secondsPerPhoto,
  photoCount,
}: UseAutoScrollOptions) {
  const [isPlaying, setIsPlaying] = useState(false);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Keep latest values in refs so the animation loop always reads current values
  const secondsPerPhotoRef = useRef(secondsPerPhoto);
  const photoCountRef = useRef(photoCount);

  useEffect(() => {
    secondsPerPhotoRef.current = secondsPerPhoto;
  }, [secondsPerPhoto]);

  useEffect(() => {
    photoCountRef.current = photoCount;
  }, [photoCount]);

  /** Compute total duration in ms from the current ref values */
  function getTotalDuration() {
    return (3 + photoCountRef.current * secondsPerPhotoRef.current + 3) * 1000;
  }

  const stop = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    const collage = collageRef.current;
    if (!collage || photoCountRef.current === 0) return;

    const totalScroll = collage.getScrollWidth() - collage.getClientWidth();
    if (totalScroll <= 0) return;

    // Start from current scroll position
    const scrollContainer = collage.getScrollContainer();
    const currentScroll = scrollContainer?.scrollLeft ?? 0;
    const currentProgress = totalScroll > 0 ? currentScroll / totalScroll : 0;

    const duration = getTotalDuration();
    startTimeRef.current = performance.now() - currentProgress * duration;

    setIsPlaying(true);

    const tick = () => {
      const coll = collageRef.current;
      if (!coll) return;

      // Re-read duration every frame so speed changes take effect immediately
      const currentDuration = getTotalDuration();
      const currentTotalScroll = coll.getScrollWidth() - coll.getClientWidth();

      const elapsed = performance.now() - startTimeRef.current;
      const progress = Math.min(elapsed / currentDuration, 1);
      const eased = easeInOutCubic(progress);

      coll.scrollTo(eased * currentTotalScroll);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(tick);
      } else {
        animationRef.current = null;
        setIsPlaying(false);
      }
    };

    animationRef.current = requestAnimationFrame(tick);
  }, [collageRef]);

  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      play();
    }
  }, [isPlaying, play, stop]);

  const restart = useCallback(() => {
    // Cancel any running animation
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    const collage = collageRef.current;
    if (collage) {
      collage.scrollTo(0);
    }

    // Small delay so the scroll resets before playing
    setTimeout(() => {
      setIsPlaying(false);
      startTimeRef.current = 0;
      play();
    }, 50);
  }, [collageRef, play]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return { isPlaying, toggle, stop, restart };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
