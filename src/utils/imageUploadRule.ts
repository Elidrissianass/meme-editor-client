export const IMAGE_UPLOAD_LIMITS = {
  maxFileSizeBytes: 15 * 1024 * 1024, // 15 MB
  maxLongestSide: 1600, // 1600 px
  minSide: 200, // 200 px
  maxPixels: 16_000_000, // 16 million pixels
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;

export const validateImageFile = (file: File): string | null => {
  const types: readonly string[] = IMAGE_UPLOAD_LIMITS.acceptedTypes;
  if (!types.includes(file.type)) {
    return `Invalid file type. Accepted types: ${IMAGE_UPLOAD_LIMITS.acceptedTypes.join(", ")}`;
  }

  if (file.size > IMAGE_UPLOAD_LIMITS.maxFileSizeBytes) {
    return `The file is too large (maximum ${IMAGE_UPLOAD_LIMITS.maxFileSizeBytes / (1024 * 1024)} MB).`;
  }

  return null;
};

export function validateImageSize(
  width: number,
  height: number,
): string | null {
  if (Math.min(width, height) < IMAGE_UPLOAD_LIMITS.minSide) {
    return `The image is too small (${IMAGE_UPLOAD_LIMITS.minSide} px minimum per side).`;
  }
  if (width * height > IMAGE_UPLOAD_LIMITS.maxPixels) {
    return `The image contains too many pixels (${IMAGE_UPLOAD_LIMITS.maxPixels / 1_000_000} megapixels maximum).`;
  }
  return null;
}

export function fitSize(width: number, height: number) {
  const k = Math.min(
    1,
    IMAGE_UPLOAD_LIMITS.maxLongestSide / Math.max(width, height),
  );
  return { width: Math.round(width * k), height: Math.round(height * k) };
}
