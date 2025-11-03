/**
 * Image Processing Utilities for Zipline
 * Client-side image manipulation before upload
 */

export interface ResizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  maintainAspectRatio?: boolean;
  quality?: number; // 0-1 for JPEG
  outputFormat?: 'jpeg' | 'png' | 'webp';
}

export interface CropOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  outputFormat?: 'jpeg' | 'png' | 'webp';
  quality?: number;
}

export interface CompressOptions {
  quality?: number; // 0-1
  maxWidth?: number;
  maxHeight?: number;
  outputFormat?: 'jpeg' | 'webp';
}

export interface WatermarkOptions {
  text?: string;
  image?: File | Blob;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
  opacity?: number; // 0-1
  fontSize?: number;
  color?: string;
}

export interface ImageInfo {
  width: number;
  height: number;
  aspectRatio: number;
  size: number;
  type: string;
}

/**
 * Resize an image
 */
export async function resizeImage(
  file: File,
  options: ResizeOptions = {}
): Promise<Blob> {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    maintainAspectRatio = true,
    quality = 0.92,
    outputFormat = 'jpeg',
  } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      let { width, height } = img;

      // Calculate new dimensions
      if (maintainAspectRatio) {
        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = (maxHeight / height) * width;
          height = maxHeight;
        }
      } else {
        width = Math.min(width, maxWidth);
        height = Math.min(height, maxHeight);
      }

      // Create canvas and draw
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to blob
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        `image/${outputFormat}`,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Crop an image
 */
export async function cropImage(
  file: File,
  options: CropOptions
): Promise<Blob> {
  const { x, y, width, height, outputFormat = 'jpeg', quality = 0.92 } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;

      // Draw cropped section
      ctx.drawImage(img, x, y, width, height, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        `image/${outputFormat}`,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Compress an image
 */
export async function compressImage(
  file: File,
  options: CompressOptions = {}
): Promise<Blob> {
  const { quality = 0.7, maxWidth, maxHeight, outputFormat = 'jpeg' } = options;

  // First resize if needed
  if (maxWidth || maxHeight) {
    return resizeImage(file, {
      maxWidth,
      maxHeight,
      quality,
      outputFormat,
    });
  }

  // Otherwise just compress
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        `image/${outputFormat}`,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Add watermark to image
 */
export async function addWatermark(
  file: File,
  options: WatermarkOptions = {}
): Promise<Blob> {
  const {
    text,
    image,
    position = 'bottom-right',
    opacity = 0.5,
    fontSize = 20,
    color = 'white',
  } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = async () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;

      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Set opacity
      ctx.globalAlpha = opacity;

      if (text) {
        // Add text watermark
        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = color;
        ctx.textBaseline = 'bottom';

        const textWidth = ctx.measureText(text).width;
        const padding = 10;

        let x = 0, y = 0;
        switch (position) {
          case 'top-left':
            x = padding;
            y = fontSize + padding;
            break;
          case 'top-right':
            x = canvas.width - textWidth - padding;
            y = fontSize + padding;
            break;
          case 'bottom-left':
            x = padding;
            y = canvas.height - padding;
            break;
          case 'bottom-right':
            x = canvas.width - textWidth - padding;
            y = canvas.height - padding;
            break;
          case 'center':
            x = (canvas.width - textWidth) / 2;
            y = canvas.height / 2;
            break;
        }

        ctx.fillText(text, x, y);
      } else if (image) {
        // Add image watermark
        const watermarkImg = new Image();
        const watermarkUrl = URL.createObjectURL(image);

        watermarkImg.onload = () => {
          URL.revokeObjectURL(watermarkUrl);

          const padding = 10;
          const wmWidth = Math.min(watermarkImg.width, canvas.width / 4);
          const wmHeight = (wmWidth / watermarkImg.width) * watermarkImg.height;

          let x = 0, y = 0;
          switch (position) {
            case 'top-left':
              x = padding;
              y = padding;
              break;
            case 'top-right':
              x = canvas.width - wmWidth - padding;
              y = padding;
              break;
            case 'bottom-left':
              x = padding;
              y = canvas.height - wmHeight - padding;
              break;
            case 'bottom-right':
              x = canvas.width - wmWidth - padding;
              y = canvas.height - wmHeight - padding;
              break;
            case 'center':
              x = (canvas.width - wmWidth) / 2;
              y = (canvas.height - wmHeight) / 2;
              break;
          }

          ctx.drawImage(watermarkImg, x, y, wmWidth, wmHeight);

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Failed to create blob'));
          }, 'image/jpeg', 0.92);
        };

        watermarkImg.src = watermarkUrl;
        return;
      }

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create blob'));
      }, 'image/jpeg', 0.92);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Rotate an image
 */
export async function rotateImage(
  file: File,
  degrees: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      // Calculate new dimensions for rotated image
      const radians = (degrees * Math.PI) / 180;
      const sin = Math.abs(Math.sin(radians));
      const cos = Math.abs(Math.cos(radians));

      canvas.width = img.height * sin + img.width * cos;
      canvas.height = img.height * cos + img.width * sin;

      // Rotate and draw
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(radians);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create blob'));
      }, 'image/jpeg', 0.92);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Convert image format
 */
export async function convertImageFormat(
  file: File,
  format: 'jpeg' | 'png' | 'webp',
  quality: number = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create blob'));
        },
        `image/${format}`,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Get image information
 */
export async function getImageInfo(file: File): Promise<ImageInfo> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.width,
        height: img.height,
        aspectRatio: img.width / img.height,
        size: file.size,
        type: file.type,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Generate thumbnail
 */
export async function generateThumbnail(
  file: File,
  size: number = 200
): Promise<Blob> {
  return resizeImage(file, {
    maxWidth: size,
    maxHeight: size,
    maintainAspectRatio: true,
    quality: 0.8,
  });
}

/**
 * Create image from canvas
 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: 'jpeg' | 'png' | 'webp' = 'jpeg',
  quality: number = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create blob'));
      },
      `image/${format}`,
      quality
    );
  });
}

/**
 * Apply grayscale filter
 */
export async function applyGrayscale(file: File): Promise<Blob> {
  return applyFilter(file, (ctx, canvas) => {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
    }

    ctx.putImageData(imageData, 0, 0);
  });
}

/**
 * Apply sepia filter
 */
export async function applySepia(file: File): Promise<Blob> {
  return applyFilter(file, (ctx, canvas) => {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
      data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
      data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
    }

    ctx.putImageData(imageData, 0, 0);
  });
}

/**
 * Adjust brightness
 */
export async function adjustBrightness(
  file: File,
  amount: number // -100 to 100
): Promise<Blob> {
  return applyFilter(file, (ctx, canvas) => {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.max(0, Math.min(255, data[i] + amount));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + amount));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + amount));
    }

    ctx.putImageData(imageData, 0, 0);
  });
}

/**
 * Apply custom filter
 */
export async function applyFilter(
  file: File,
  filter: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      filter(ctx, canvas);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create blob'));
      }, 'image/jpeg', 0.92);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Batch process images
 */
export async function batchProcessImages(
  files: File[],
  processor: (file: File) => Promise<Blob>,
  onProgress?: (current: number, total: number) => void
): Promise<Blob[]> {
  const results: Blob[] = [];

  for (let i = 0; i < files.length; i++) {
    const result = await processor(files[i]);
    results.push(result);

    if (onProgress) {
      onProgress(i + 1, files.length);
    }
  }

  return results;
}
