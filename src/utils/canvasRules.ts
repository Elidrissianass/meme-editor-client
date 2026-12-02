export const DISPLAY_MAX = 720;
export const displayScale = (imageWidth: number, containerWidth: number) =>
  Math.min(1, DISPLAY_MAX / imageWidth, containerWidth / imageWidth);

export const clamp = (v: number, min: number, max: number) => {
  return Math.min(max, Math.max(min, v));
};
