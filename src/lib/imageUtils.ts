export type QualityPreset = "compact" | "mobile" | "detail";

export const QUALITY_MAX_SIDE: Record<QualityPreset, number> = {
  compact: 512,
  mobile: 640,
  detail: 768,
};

export interface PreparedImage {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  bytes: number;
}

export function snapTo64(value: number, min = 256, max = 768): number {
  const clamped = Math.min(max, Math.max(min, value));
  return Math.max(min, Math.min(max, Math.round(clamped / 64) * 64));
}

export function computeTargetDimensions(
  naturalWidth: number,
  naturalHeight: number,
  quality: QualityPreset
): { width: number; height: number } {
  const maxSide = QUALITY_MAX_SIDE[quality];
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    return { width: maxSide, height: maxSide };
  }

  const ratio = naturalWidth / naturalHeight;
  let targetW: number;
  let targetH: number;

  if (ratio >= 1) {
    targetW = maxSide;
    targetH = maxSide / ratio;
  } else {
    targetH = maxSide;
    targetW = maxSide * ratio;
  }

  return {
    width: snapTo64(targetW, 256, maxSide),
    height: snapTo64(targetH, 256, maxSide),
  };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = src;
  });
}

export async function prepareImageForUpload(
  source: File | string,
  quality: QualityPreset
): Promise<PreparedImage> {
  let objectUrl: string | null = null;
  try {
    const src = typeof source === "string" ? source : (objectUrl = URL.createObjectURL(source));
    const img = await loadImageElement(src);
    const originalWidth = img.naturalWidth;
    const originalHeight = img.naturalHeight;
    const { width, height } = computeTargetDimensions(originalWidth, originalHeight, quality);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable");
    }

    // Center-crop slightly to match snapped aspect ratio cleanly without stretching
    const srcRatio = originalWidth / originalHeight;
    const dstRatio = width / height;
    let sx = 0;
    let sy = 0;
    let sw = originalWidth;
    let sh = originalHeight;

    if (srcRatio > dstRatio) {
      sw = originalHeight * dstRatio;
      sx = (originalWidth - sw) / 2;
    } else if (srcRatio < dstRatio) {
      sh = originalWidth / dstRatio;
      sy = (originalHeight - sh) / 2;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);

    const jpegQuality = quality === "compact" ? 0.82 : quality === "mobile" ? 0.85 : 0.88;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Failed to compress image"));
        },
        "image/jpeg",
        jpegQuality
      );
    });

    const dataUrl = canvas.toDataURL("image/jpeg", jpegQuality);
    return {
      blob,
      dataUrl,
      width,
      height,
      originalWidth,
      originalHeight,
      bytes: blob.size,
    };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function shareImageDataUrl(dataUrl: string, title: string): Promise<boolean> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const file = new File([blob], "modinauta-referencia.jpg", { type: blob.type || "image/jpeg" });
    if (typeof navigator.canShare === "function" && !navigator.canShare({ files: [file] })) {
      return false;
    }
    await navigator.share({
      title,
      files: [file],
    });
    return true;
  } catch {
    return false;
  }
}
