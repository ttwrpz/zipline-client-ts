/**
 * File Validation Utilities for Zipline
 * Comprehensive file validation before upload
 */

export interface ValidationRule {
  name: string;
  validate: (file: File) => boolean | Promise<boolean>;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface FileValidationOptions {
  maxSize?: number; // bytes
  minSize?: number; // bytes
  allowedTypes?: string[]; // MIME types
  allowedExtensions?: string[];
  disallowedExtensions?: string[];
  maxDimensions?: { width: number; height: number }; // for images
  minDimensions?: { width: number; height: number }; // for images
  maxDuration?: number; // seconds, for videos
  requireDimensions?: boolean; // for images
  customRules?: ValidationRule[];
}

/**
 * Validate a single file
 */
export async function validateFile(
  file: File,
  options: FileValidationOptions = {}
): Promise<ValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Size validation
  if (options.maxSize && file.size > options.maxSize) {
    errors.push(
      `File size (${formatBytes(file.size)}) exceeds maximum allowed size (${formatBytes(options.maxSize)})`
    );
  }

  if (options.minSize && file.size < options.minSize) {
    errors.push(
      `File size (${formatBytes(file.size)}) is below minimum required size (${formatBytes(options.minSize)})`
    );
  }

  // Empty file check
  if (file.size === 0) {
    errors.push('File is empty (0 bytes)');
  }

  // MIME type validation
  if (options.allowedTypes && options.allowedTypes.length > 0) {
    if (!options.allowedTypes.includes(file.type)) {
      errors.push(
        `File type "${file.type}" is not allowed. Allowed types: ${options.allowedTypes.join(', ')}`
      );
    }
  }

  // Extension validation
  const extension = getFileExtension(file.name);

  if (options.allowedExtensions && options.allowedExtensions.length > 0) {
    if (!options.allowedExtensions.includes(extension)) {
      errors.push(
        `File extension ".${extension}" is not allowed. Allowed extensions: ${options.allowedExtensions.map(e => '.' + e).join(', ')}`
      );
    }
  }

  if (options.disallowedExtensions && options.disallowedExtensions.includes(extension)) {
    errors.push(`File extension ".${extension}" is not allowed`);
  }

  // Image-specific validation
  if (file.type.startsWith('image/')) {
    if (options.requireDimensions || options.maxDimensions || options.minDimensions) {
      try {
        const dimensions = await getImageDimensions(file);

        if (options.maxDimensions) {
          if (
            dimensions.width > options.maxDimensions.width ||
            dimensions.height > options.maxDimensions.height
          ) {
            errors.push(
              `Image dimensions (${dimensions.width}x${dimensions.height}) exceed maximum allowed (${options.maxDimensions.width}x${options.maxDimensions.height})`
            );
          }
        }

        if (options.minDimensions) {
          if (
            dimensions.width < options.minDimensions.width ||
            dimensions.height < options.minDimensions.height
          ) {
            errors.push(
              `Image dimensions (${dimensions.width}x${dimensions.height}) are below minimum required (${options.minDimensions.width}x${options.minDimensions.height})`
            );
          }
        }
      } catch (error) {
        warnings.push('Could not validate image dimensions');
      }
    }
  }

  // Video-specific validation
  if (file.type.startsWith('video/') && options.maxDuration) {
    try {
      const duration = await getVideoDuration(file);
      if (duration > options.maxDuration) {
        errors.push(
          `Video duration (${duration.toFixed(1)}s) exceeds maximum allowed (${options.maxDuration}s)`
        );
      }
    } catch (error) {
      warnings.push('Could not validate video duration');
    }
  }

  // Custom rules
  if (options.customRules) {
    for (const rule of options.customRules) {
      try {
        const result = await rule.validate(file);
        if (!result) {
          errors.push(rule.message);
        }
      } catch (error) {
        warnings.push(`Custom rule "${rule.name}" failed to execute`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate multiple files
 */
export async function validateFiles(
  files: File[],
  options: FileValidationOptions = {}
): Promise<Map<File, ValidationResult>> {
  const results = new Map<File, ValidationResult>();

  for (const file of files) {
    const result = await validateFile(file, options);
    results.set(file, result);
  }

  return results;
}

/**
 * Filter valid files from a list
 */
export async function filterValidFiles(
  files: File[],
  options: FileValidationOptions = {}
): Promise<{ valid: File[]; invalid: Array<{ file: File; result: ValidationResult }> }> {
  const valid: File[] = [];
  const invalid: Array<{ file: File; result: ValidationResult }> = [];

  const results = await validateFiles(files, options);

  for (const [file, result] of results) {
    if (result.valid) {
      valid.push(file);
    } else {
      invalid.push({ file, result });
    }
  }

  return { valid, invalid };
}

/**
 * Get image dimensions
 */
export function getImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.width,
        height: img.height,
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
 * Get video duration
 */
export function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video'));
    };

    video.src = url;
  });
}

/**
 * Get file extension
 */
export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/**
 * Check if file is an image
 */
export function isImage(file: File): boolean {
  return file.type.startsWith('image/');
}

/**
 * Check if file is a video
 */
export function isVideo(file: File): boolean {
  return file.type.startsWith('video/');
}

/**
 * Check if file is an audio
 */
export function isAudio(file: File): boolean {
  return file.type.startsWith('audio/');
}

/**
 * Check if file is a document
 */
export function isDocument(file: File): boolean {
  const documentTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
  ];
  return documentTypes.includes(file.type);
}

/**
 * Format bytes to human readable
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Common validation presets
 */
export const ValidationPresets = {
  images: {
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    maxSize: 10 * 1024 * 1024, // 10MB
  },
  videos: {
    allowedTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    maxSize: 100 * 1024 * 1024, // 100MB
  },
  documents: {
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    maxSize: 25 * 1024 * 1024, // 25MB
  },
  archives: {
    allowedTypes: [
      'application/zip',
      'application/x-rar-compressed',
      'application/x-7z-compressed',
    ],
    maxSize: 500 * 1024 * 1024, // 500MB
  },
  avatars: {
    allowedTypes: ['image/jpeg', 'image/png'],
    maxSize: 2 * 1024 * 1024, // 2MB
    maxDimensions: { width: 2000, height: 2000 },
    minDimensions: { width: 100, height: 100 },
  },
};

/**
 * Get file info summary
 */
export function getFileInfo(file: File): {
  name: string;
  size: string;
  type: string;
  extension: string;
  lastModified: Date;
} {
  return {
    name: file.name,
    size: formatBytes(file.size),
    type: file.type || 'unknown',
    extension: getFileExtension(file.name),
    lastModified: new Date(file.lastModified),
  };
}

/**
 * Sanitize filename
 */
export function sanitizeFilename(filename: string): string {
  // Remove unsafe characters
  let sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  
  // Remove multiple underscores
  sanitized = sanitized.replace(/_+/g, '_');
  
  // Trim underscores from start and end
  sanitized = sanitized.replace(/^_+|_+$/g, '');
  
  // Limit length
  if (sanitized.length > 255) {
    const extension = getFileExtension(sanitized);
    const nameWithoutExt = sanitized.slice(0, sanitized.lastIndexOf('.'));
    sanitized = nameWithoutExt.slice(0, 255 - extension.length - 1) + '.' + extension;
  }

  return sanitized || 'file';
}

/**
 * Check file signature (magic numbers)
 */
export async function checkFileSignature(file: File): Promise<{
  matches: boolean;
  detectedType: string;
  declaredType: string;
}> {
  const buffer = await file.slice(0, 4).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  
  const signatures: Record<string, { bytes: number[]; type: string }> = {
    jpeg: { bytes: [0xFF, 0xD8, 0xFF], type: 'image/jpeg' },
    png: { bytes: [0x89, 0x50, 0x4E, 0x47], type: 'image/png' },
    gif: { bytes: [0x47, 0x49, 0x46], type: 'image/gif' },
    pdf: { bytes: [0x25, 0x50, 0x44, 0x46], type: 'application/pdf' },
    zip: { bytes: [0x50, 0x4B, 0x03, 0x04], type: 'application/zip' },
  };

  let detectedType = 'unknown';
  
  for (const [name, sig] of Object.entries(signatures)) {
    if (bytes.slice(0, sig.bytes.length).every((b, i) => b === sig.bytes[i])) {
      detectedType = sig.type;
      break;
    }
  }

  return {
    matches: detectedType === file.type,
    detectedType,
    declaredType: file.type,
  };
}
