/**
 * Zipline TypeScript Client
 * Main entry point
 */

// Core client
export { ZiplineClient, createZiplineClient } from './client';

// Helper functions
export { uploadLargeFile, batchUpload } from './helpers';
export { formatBytes, parseRelativeTime, createDeletionDate } from './utils';

// Bulk operations
export {
  bulkUpload,
  bulkDelete,
  bulkUpdate,
  bulkMoveToFolder,
  bulkSetExpiration,
  bulkDownload,
  getBulkStats,
  filterResults,
  groupResults,
} from './bulk';

export type {
  BulkUploadOptions,
  BulkUploadResult,
  BulkDeleteOptions,
  BulkDeleteResult,
  BulkUpdateOptions,
  BulkUpdateResult,
  BulkOperationProgress,
} from './bulk';

// Download operations
export {
  downloadFile,
  downloadFileFromUrl,
  downloadMultipleAsZip,
  triggerBrowserDownload,
  downloadFileNode,
  downloadFileAsBase64,
  downloadFileAsArrayBuffer,
  downloadFileAsText,
  streamDownload,
  formatSpeed,
  formatTimeRemaining,
} from './download';

export type {
  DownloadOptions,
  DownloadProgress,
  DownloadResult,
} from './download';

// Validation utilities
export {
  validateFile,
  validateFiles,
  filterValidFiles,
  getImageDimensions,
  getVideoDuration,
  getFileExtension,
  isImage,
  isVideo,
  isAudio,
  isDocument,
  ValidationPresets,
  getFileInfo,
  sanitizeFilename,
  checkFileSignature,
} from './validation';

export type {
  ValidationRule,
  ValidationResult,
  FileValidationOptions,
} from './validation';

// Image processing
export {
  resizeImage,
  cropImage,
  compressImage,
  addWatermark,
  rotateImage,
  convertImageFormat,
  getImageInfo,
  generateThumbnail,
  canvasToBlob,
  applyGrayscale,
  applySepia,
  adjustBrightness,
  applyFilter,
  batchProcessImages,
} from './image';

export type {
  ResizeOptions,
  CropOptions,
  CompressOptions,
  WatermarkOptions,
  ImageInfo,
} from './image';

// Core types
export type {
  ZiplineConfig,
  ZiplineFile,
  UploadResponse,
  UploadOptions,
  FileInfo,
  UserStats,
  RecentFile,
  IncompleteFile,
  Folder,
  TokenInfo,
  ZiplineError,
  PartialUploadInitResponse,
  PartialUploadChunkResponse,
} from './types';
