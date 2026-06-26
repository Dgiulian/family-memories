/** Generate random collage properties for a photo */
export function randomCollageProps() {
  return {
    rotation: Math.random() * 16 - 8, // -8 to 8 degrees
    scale: 0.75 + Math.random() * 0.5, // 0.75 to 1.25
    offsetY: Math.random() * 40 - 20, // -20% to 20%
    offsetX: Math.random() * 40 - 20, // -20% to 20%
    zIndex: Math.floor(Math.random() * 10),
    size: 30 + Math.floor(Math.random() * 40), // 30–70% of viewport height
  };
}
