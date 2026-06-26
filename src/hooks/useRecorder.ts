import { useState, useRef, useCallback } from "react";
import type { CollageViewHandle } from "../components/CollageView";
import type { Photo, ProjectSettings, AspectRatio } from "../types";
import { ASPECT_RATIO_DIMENSIONS, getPhotoRatioValue } from "../types";

interface UseRecorderOptions {
  collageRef: React.RefObject<CollageViewHandle | null>;
  scrollDurationPerPhoto: number; // seconds
  photos: Photo[];
  settings: ProjectSettings;
  audioFile: File | null;
  autoScrollOnRecord: boolean;
  aspectRatio: AspectRatio;
}

export function useRecorder({
  collageRef,
  scrollDurationPerPhoto,
  photos,
  settings,
  audioFile,
  autoScrollOnRecord,
  aspectRatio,
}: UseRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cleanup = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.src = "";
      audioElementRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (canvasRef.current) {
      canvasRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (photos.length === 0) return;

    const dims = ASPECT_RATIO_DIMENSIONS[aspectRatio];

    // Step 1: Preload all photo images
    const images = await Promise.all(
      photos.map(
        (photo) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = photo.url;
          }),
      ),
    );

    // Step 2: Create offscreen canvas
    const canvas = document.createElement("canvas");
    canvas.width = dims.width;
    canvas.height = dims.height;
    canvasRef.current = canvas;
    const ctx = canvas.getContext("2d")!;

    // Step 3: Set up streams
    const canvasStream = canvas.captureStream(30);
    let combinedStream: MediaStream;

    if (audioFile) {
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const audioUrl = URL.createObjectURL(audioFile);
      const audioElement = new Audio(audioUrl);
      audioElementRef.current = audioElement;

      await new Promise<void>((resolve) => {
        audioElement.addEventListener("canplaythrough", () => resolve(), {
          once: true,
        });
        audioElement.load();
      });

      const audioSource = audioContext.createMediaElementSource(audioElement);
      const destination = audioContext.createMediaStreamDestination();
      audioSource.connect(destination);
      audioSource.connect(audioContext.destination);

      combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...destination.stream.getAudioTracks(),
      ]);

      audioElement.play();
    } else {
      combinedStream = canvasStream;
    }

    // Step 4: Set up MediaRecorder
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";

    const mediaRecorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: 5_000_000,
    });
    mediaRecorderRef.current = mediaRecorder;

    const chunks: Blob[] = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      setIsProcessing(true);

      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "family-memories.webm";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      cleanup();
      setIsProcessing(false);
      setIsRecording(false);
    };

    // Step 5: Also auto-scroll the DOM view if enabled (for visual feedback)
    if (autoScrollOnRecord && collageRef.current) {
      collageRef.current.scrollTo(0);
    }

    // Step 6: Start recording + canvas render loop
    mediaRecorder.start(200);
    setIsRecording(true);

    // Layout constants for canvas rendering
    const W = dims.width;
    const H = dims.height;
    const titleDuration = 3000; // 3s
    const outroDuration = 3000; // 3s
    const photoDuration = photos.length * scrollDurationPerPhoto * 1000;
    const totalDuration = titleDuration + photoDuration + outroDuration;

    // Each photo occupies a horizontal "slot" in the virtual scroll
    const slotWidth = W * 0.6; // each photo gets 60% of viewport width as its slot
    const totalCanvasScroll = photos.length * slotWidth;

    // No fixed size classes — each photo uses its own size field

    const startTime = performance.now();

    const renderFrame = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);

      // Clear canvas with dark background
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, W, H);

      // Subtle warm radial gradient
      const grad = ctx.createRadialGradient(
        W / 2,
        H / 2,
        0,
        W / 2,
        H / 2,
        W * 0.5,
      );
      grad.addColorStop(0, "rgba(196, 149, 106, 0.04)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      if (elapsed < titleDuration) {
        // --- TITLE SCREEN ---
        const titleProgress = elapsed / titleDuration;
        const titleAlpha = easeOutCubic(Math.min(titleProgress * 2, 1)); // fade in first half
        const titleScale =
          0.8 + 0.2 * easeOutCubic(Math.min(titleProgress * 2, 1));

        ctx.save();
        ctx.globalAlpha = titleAlpha;
        ctx.translate(W / 2, H / 2);
        ctx.scale(titleScale, titleScale);

        ctx.fillStyle = "#f0e6d3";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `700 ${settings.titleFontSize}px "Playfair Display", Georgia, serif`;

        // Word wrap title
        drawWrappedText(
          ctx,
          settings.title,
          0,
          0,
          W * 0.7,
          settings.titleFontSize * 1.2,
        );

        ctx.restore();
      } else if (elapsed < titleDuration + photoDuration) {
        // --- PHOTOS ---
        const photoElapsed = elapsed - titleDuration;
        const photoProgress = photoElapsed / photoDuration;
        const scrollX = photoProgress * totalCanvasScroll;

        // Also scroll the DOM view for visual feedback
        if (autoScrollOnRecord && collageRef.current) {
          const domTotalScroll =
            collageRef.current.getScrollWidth() -
            collageRef.current.getClientWidth();
          // Map photo progress to DOM scroll (skip title/outro portions)
          collageRef.current.scrollTo(photoProgress * domTotalScroll);
        }

        for (let i = 0; i < photos.length; i++) {
          const photo = photos[i];
          const img = images[i];

          // Determine display dimensions based on per-photo size and aspect ratio
          const cropRatio = getPhotoRatioValue(photo.cropAspectRatio);
          const nativeRatio = img.width / img.height;
          const displayRatio = cropRatio ?? nativeRatio;

          // photo.size is a percentage (25–100) of viewport height
          const photoH = H * (photo.size / 100);
          const photoW = displayRatio * photoH;

          // Calculate source crop region (center crop to the target aspect ratio)
          let sx = 0,
            sy = 0,
            sw = img.width,
            sh = img.height;
          if (cropRatio != null) {
            if (nativeRatio > cropRatio) {
              // Image is wider than target — crop sides
              sw = img.height * cropRatio;
              sx = (img.width - sw) / 2;
            } else {
              // Image is taller than target — crop top/bottom
              sh = img.width / cropRatio;
              sy = (img.height - sh) / 2;
            }
          }

          // Photo's center X in virtual scroll space
          const slotCenterX = i * slotWidth + slotWidth / 2;
          // Position on screen
          const screenX = slotCenterX - scrollX + W * 0.2;

          // Skip if off-screen
          if (
            screenX + photoW / 2 < -photoW ||
            screenX - photoW / 2 > W + photoW
          )
            continue;

          // Parallax offset
          const viewportCenter = scrollX + W / 2;
          const distFromCenter = (slotCenterX - viewportCenter) / W;
          const parallaxY = (i % 2 === 0 ? 1 : -1) * distFromCenter * 40;

          // Fade in/out based on proximity to viewport
          const normalizedDist = Math.abs(distFromCenter);
          const alpha = Math.max(0, Math.min(1, 1.5 - normalizedDist * 2));

          const centerY = H / 2 + (photo.offsetY / 100) * H * 0.3 + parallaxY;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(screenX, centerY);
          ctx.rotate((photo.rotation * Math.PI) / 180);
          ctx.scale(photo.scale, photo.scale);

          // Photo frame shadow
          ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
          ctx.shadowBlur = 20;
          ctx.shadowOffsetY = 4;

          // Photo border (like a print)
          const borderSize = 3;
          ctx.fillStyle = "rgba(240, 230, 211, 0.08)";
          ctx.fillRect(
            -photoW / 2 - borderSize,
            -photoH / 2 - borderSize,
            photoW + borderSize * 2,
            photoH + borderSize * 2,
          );

          // Draw image (with source crop for aspect ratio)
          ctx.shadowColor = "transparent";
          ctx.drawImage(
            img,
            sx,
            sy,
            sw,
            sh,
            -photoW / 2,
            -photoH / 2,
            photoW,
            photoH,
          );

          // Caption
          if (photo.caption) {
            ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
            ctx.shadowBlur = 8;
            ctx.fillStyle = "#a89882";
            ctx.font = `italic ${Math.round(H * 0.02)}px "Playfair Display", Georgia, serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillText(photo.caption, 0, photoH / 2 + 12);
          }

          ctx.restore();
        }
      } else {
        // --- OUTRO SCREEN ---
        const outroElapsed = elapsed - titleDuration - photoDuration;
        const outroProgress = outroElapsed / outroDuration;
        const outroAlpha = easeOutCubic(Math.min(outroProgress * 2, 1));
        const outroY = 30 * (1 - easeOutCubic(Math.min(outroProgress * 2, 1)));

        ctx.save();
        ctx.globalAlpha = outroAlpha;
        ctx.translate(W / 2, H / 2 + outroY);

        ctx.fillStyle = "#a89882";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `italic 400 ${settings.outroFontSize}px "Playfair Display", Georgia, serif`;
        drawWrappedText(
          ctx,
          settings.outroText,
          0,
          0,
          W * 0.7,
          settings.outroFontSize * 1.4,
        );

        ctx.restore();
      }

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(renderFrame);
      } else {
        // Render one final frame, then stop
        setTimeout(() => {
          if (
            mediaRecorderRef.current &&
            mediaRecorderRef.current.state !== "inactive"
          ) {
            mediaRecorderRef.current.stop();
          }
        }, 500);
      }
    };

    animationRef.current = requestAnimationFrame(renderFrame);
  }, [
    collageRef,
    scrollDurationPerPhoto,
    photos,
    settings,
    audioFile,
    autoScrollOnRecord,
    aspectRatio,
    cleanup,
  ]);

  const stopRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanup();
      setIsRecording(false);
    }
  }, [cleanup]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return { isRecording, isProcessing, toggleRecording };
}

// --- Helpers ---

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Prevent unused warning — kept for potential future use
void easeInOutCubic;

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  const totalHeight = lines.length * lineHeight;
  const startY = y - totalHeight / 2 + lineHeight / 2;

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x, startY + i * lineHeight);
  }
}
