import { useState, useRef, useCallback } from 'react';
import type { CollageViewHandle } from '../components/CollageView';

interface UseRecorderOptions {
  collageRef: React.RefObject<CollageViewHandle | null>;
  scrollDurationPerPhoto: number; // seconds
  photoCount: number;
  audioFile: File | null;
}

export function useRecorder({
  collageRef,
  scrollDurationPerPhoto,
  photoCount,
  audioFile,
}: UseRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = useCallback(async () => {
    const collage = collageRef.current;
    if (!collage) return;

    const scrollContainer = collage.getScrollContainer();
    if (!scrollContainer) return;

    // Reset scroll to start
    collage.scrollTo(0);

    // Wait a frame for scroll to reset
    await new Promise((r) => requestAnimationFrame(r));

    // Capture the scroll container as a stream
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    // Set canvas size to match the viewport
    const rect = scrollContainer.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const canvasStream = canvas.captureStream(30);

    // Handle audio if provided
    let combinedStream: MediaStream;

    if (audioFile) {
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const audioElement = new Audio(URL.createObjectURL(audioFile));
      audioElement.crossOrigin = 'anonymous';
      audioElementRef.current = audioElement;

      const audioSource = audioContext.createMediaElementSource(audioElement);
      audioSourceRef.current = audioSource;

      const destination = audioContext.createMediaStreamDestination();
      audioSource.connect(destination);
      audioSource.connect(audioContext.destination);

      const audioTracks = destination.stream.getAudioTracks();
      combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...audioTracks,
      ]);

      audioElement.play();
    } else {
      combinedStream = canvasStream;
    }

    const mediaRecorder = new MediaRecorder(combinedStream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 5000000,
    });
    mediaRecorderRef.current = mediaRecorder;

    const chunks: Blob[] = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      setIsProcessing(true);
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'family-memories.webm';
      a.click();
      URL.revokeObjectURL(url);
      setIsProcessing(false);
      setIsRecording(false);

      // Cleanup audio
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };

    mediaRecorder.start(100);
    setIsRecording(true);

    // Total scroll distance
    const totalScroll = collage.getScrollWidth() - collage.getClientWidth();
    // Total duration: title (3s) + photos + outro (3s)
    const totalDuration = (3 + photoCount * scrollDurationPerPhoto + 3) * 1000;
    const startTime = performance.now();

    // Frame capture + auto-scroll loop
    const captureFrame = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);

      // Smooth easing
      const eased = easeInOutCubic(progress);
      collage.scrollTo(eased * totalScroll);

      // Capture the scroll container to canvas using html approach
      // We'll use a simpler approach: capture via requestAnimationFrame
      drawScrollContainerToCanvas(scrollContainer, canvas, ctx);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(captureFrame);
      } else {
        // Recording complete
        mediaRecorder.stop();
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      }
    };

    animationRef.current = requestAnimationFrame(captureFrame);
  }, [collageRef, scrollDurationPerPhoto, photoCount, audioFile]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }
    setIsRecording(false);
  }, []);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return { isRecording, isProcessing, toggleRecording };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function drawScrollContainerToCanvas(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
) {
  // Use a foreignObject SVG approach for capturing DOM to canvas
  const data = new XMLSerializer().serializeToString(container);
  const svgBlob = new Blob(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}">
        <foreignObject width="100%" height="100%">
          ${data}
        </foreignObject>
      </svg>`,
    ],
    { type: 'image/svg+xml;charset=utf-8' }
  );

  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
