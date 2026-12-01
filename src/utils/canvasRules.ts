export const DISPLAY_MAX = 720;
export const displayScale = (width: number) => Math.min(1, DISPLAY_MAX / width);

export const clamp = (v: number, min: number, max: number) => {
  return Math.min(max, Math.max(min, v));
};
