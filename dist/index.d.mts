/**
 * Type definitions for Zipline API
 */
interface ZiplineConfig {
    baseUrl: string;
    token: string;
    defaultHeaders?: Record<string, string>;
}
interface ZiplineFile {
    id: string;
    type: string;
    url: string;
    pending?: boolean;
}
interface UploadResponse {
    files: ZiplineFile[];
    deletesAt?: string;
    assumedMimetypes?: boolean[];
}
interface UploadOptions {
    /** When the file should be deleted (relative time like "1d" or date string with "date=" prefix) */
    deletesAt?: string;
    /** Image compression percentage (0-100) */
    imageCompressionPercent?: number;
    /** Custom domain to use for the file URL */
    domain?: string;
    /** Folder ID to upload to */
    folderId?: string;
    /** Custom filename format: "random", "date", "uuid", "name", "gfycat", "zws" */
    format?: string;
    /** Custom filename (overrides format) */
    filename?: string;
    /** Password to protect the file */
    password?: string;
    /** Maximum number of views before deletion */
    maxViews?: number;
    /** Whether to remove GPS data from images */
    removeGps?: boolean;
    /** Return plain text URL instead of JSON */
    noJson?: boolean;
    /** Embed title */
    embedTitle?: string;
    /** Embed description */
    embedDescription?: string;
    /** Embed color (hex without #) */
    embedColor?: string;
    /** Embed site name */
    embedSiteName?: string;
}
interface FileInfo {
    id: string;
    name: string;
    mimetype: string;
    size: number;
    url: string;
    deletesAt?: string;
    createdAt: string;
    expiresAt?: string;
    views: number;
    maxViews?: number;
    folderId?: string;
    userId: string;
}
interface UserStats {
    user: {
        id: string;
        username: string;
        email?: string;
        administrator: boolean;
        createdAt: string;
    };
    count: number;
    size: number;
    avgSize: number;
}
interface RecentFile {
    id: string;
    name: string;
    mimetype: string;
    url: string;
    createdAt: string;
    size: number;
}
interface IncompleteFile {
    id: string;
    name: string;
    mimetype: string;
    size: number;
    chunks: number;
    chunksUploaded: number;
    createdAt: string;
}
interface Folder {
    id: string;
    name: string;
    public: boolean;
    createdAt: string;
    userId: string;
}
interface TokenInfo {
    token: string;
    createdAt: string;
    expiresAt?: string;
}
interface ZiplineError {
    error: string;
    message?: string;
    statusCode: number;
}
interface PartialUploadInitResponse {
    id: string;
    chunkSize: number;
    maxChunks: number;
}
interface PartialUploadChunkResponse {
    chunksUploaded: number;
    chunksRemaining: number;
    complete: boolean;
    file?: ZiplineFile;
}

/**
 * Zipline API Client
 */

declare class ZiplineClient {
    private config;
    constructor(config: ZiplineConfig);
    /**
     * Make a request to the Zipline API
     */
    private request;
    /**
     * Upload one or more files to Zipline
     * @param files - File objects or file paths to upload
     * @param options - Upload options
     */
    uploadFiles(files: File[] | Blob[], options?: UploadOptions): Promise<UploadResponse | string>;
    /**
     * Initialize a partial (chunked) upload for large files
     * @param filename - Name of the file
     * @param size - Total size of the file in bytes
     * @param mimetype - MIME type of the file
     */
    initPartialUpload(filename: string, size: number, mimetype: string): Promise<PartialUploadInitResponse>;
    /**
     * Upload a chunk of a partial upload
     * @param uploadId - The upload ID from initPartialUpload
     * @param chunkIndex - The index of the chunk (0-based)
     * @param chunk - The chunk data
     */
    uploadPartialChunk(uploadId: string, chunkIndex: number, chunk: Blob): Promise<PartialUploadChunkResponse>;
    /**
     * Get or regenerate the user's upload token
     * @param regenerate - Whether to regenerate the token
     */
    getUserToken(regenerate?: boolean): Promise<TokenInfo>;
    /**
     * Get recent files uploaded by the user
     * @param limit - Number of files to return (default: 10)
     */
    getRecentFiles(limit?: number): Promise<RecentFile[]>;
    /**
     * Get user statistics (file count, total size, etc.)
     */
    getUserStats(): Promise<UserStats>;
    /**
     * Get all incomplete (partial) uploads for the user
     */
    getIncompleteFiles(): Promise<IncompleteFile[]>;
    /**
     * Get information about a specific file
     * @param fileId - The file ID
     */
    getFile(fileId: string): Promise<FileInfo>;
    /**
     * Delete a file
     * @param fileId - The file ID
     */
    deleteFile(fileId: string): Promise<void>;
    /**
     * Update file metadata
     * @param fileId - The file ID
     * @param updates - File updates
     */
    updateFile(fileId: string, updates: Partial<{
        name: string;
        deletesAt: string;
        maxViews: number;
        password: string;
    }>): Promise<FileInfo>;
    /**
     * Get all files for the user
     * @param folderId - Optional folder ID to filter by
     * @param page - Page number (default: 1)
     * @param limit - Files per page (default: 50)
     */
    listFiles(folderId?: string, page?: number, limit?: number): Promise<{
        files: FileInfo[];
        count: number;
        pages: number;
    }>;
    /**
     * Get all folders for the user
     */
    listFolders(): Promise<Folder[]>;
    /**
     * Create a new folder
     * @param name - Folder name
     * @param isPublic - Whether the folder is public
     */
    createFolder(name: string, isPublic?: boolean): Promise<Folder>;
    /**
     * Get a specific folder
     * @param folderId - The folder ID
     */
    getFolder(folderId: string): Promise<Folder>;
    /**
     * Update a folder
     * @param folderId - The folder ID
     * @param updates - Folder updates
     */
    updateFolder(folderId: string, updates: Partial<{
        name: string;
        public: boolean;
    }>): Promise<Folder>;
    /**
     * Delete a folder
     * @param folderId - The folder ID
     */
    deleteFolder(folderId: string): Promise<void>;
    /**
     * Check if the API is accessible and healthy
     */
    healthCheck(): Promise<{
        ok: boolean;
    }>;
    /**
     * Get version information
     */
    getVersion(): Promise<{
        version: string;
        releaseDate: string;
    }>;
    /**
     * Get public statistics (if enabled)
     */
    getPublicStats(): Promise<{
        count: number;
        size: number;
        typesCount: Record<string, number>;
    }>;
}
/**
 * Create a Zipline client instance
 */
declare function createZiplineClient(config: ZiplineConfig): ZiplineClient;

/**
 * Helper functions for Zipline operations
 */

/**
 * Upload a large file in chunks
 * @param client - Zipline client instance
 * @param file - File to upload
 * @param chunkSize - Size of each chunk in bytes (default: 5MB)
 * @param onProgress - Progress callback
 */
declare function uploadLargeFile(client: ZiplineClient, file: File | Blob, chunkSize?: number, onProgress?: (progress: number, chunksUploaded: number, totalChunks: number) => void): Promise<ZiplineFile>;
/**
 * Batch upload multiple files with error handling
 * @param client - Zipline client instance
 * @param files - Files to upload
 * @param options - Upload options
 * @param onFileComplete - Callback for each completed file
 */
declare function batchUpload(client: ZiplineClient, files: File[], options?: UploadOptions, onFileComplete?: (file: File, result: UploadResponse | Error) => void): Promise<Array<{
    file: File;
    result: UploadResponse | Error;
}>>;

/**
 * Utility functions for Zipline
 */
/**
 * Format bytes to human-readable size
 */
declare function formatBytes(bytes: number, decimals?: number): string;
/**
 * Parse relative time string (e.g., "1d", "2h", "30m") to milliseconds
 */
declare function parseRelativeTime(timeStr: string): number;
/**
 * Create a deletion date header value
 * @param value - Either a Date object or relative time string (e.g., "1d")
 */
declare function createDeletionDate(value: Date | string): string;

/**
 * Bulk Operations for Zipline
 * Advanced batch processing with retry, parallel uploads, and queue management
 */

interface BulkUploadOptions extends UploadOptions {
    /** Maximum number of concurrent uploads */
    concurrency?: number;
    /** Number of retry attempts on failure */
    retries?: number;
    /** Delay between retries in milliseconds */
    retryDelay?: number;
    /** Continue on error instead of stopping */
    continueOnError?: boolean;
}
interface BulkUploadResult {
    file: File;
    success: boolean;
    result?: UploadResponse;
    error?: ZiplineError;
    retries: number;
}
interface BulkDeleteOptions {
    /** Maximum number of concurrent deletions */
    concurrency?: number;
    /** Continue on error instead of stopping */
    continueOnError?: boolean;
}
interface BulkDeleteResult {
    fileId: string;
    success: boolean;
    error?: ZiplineError;
}
interface BulkUpdateOptions {
    /** Maximum number of concurrent updates */
    concurrency?: number;
    /** Continue on error instead of stopping */
    continueOnError?: boolean;
}
interface BulkUpdateResult {
    fileId: string;
    success: boolean;
    result?: FileInfo;
    error?: ZiplineError;
}
interface BulkOperationProgress {
    total: number;
    completed: number;
    succeeded: number;
    failed: number;
    pending: number;
    percentage: number;
}
/**
 * Upload multiple files with advanced options
 */
declare function bulkUpload(client: ZiplineClient, files: File[], options?: BulkUploadOptions, onProgress?: (progress: BulkOperationProgress) => void): Promise<BulkUploadResult[]>;
/**
 * Delete multiple files
 */
declare function bulkDelete(client: ZiplineClient, fileIds: string[], options?: BulkDeleteOptions, onProgress?: (progress: BulkOperationProgress) => void): Promise<BulkDeleteResult[]>;
/**
 * Update multiple files
 */
declare function bulkUpdate(client: ZiplineClient, updates: Array<{
    fileId: string;
    data: Partial<FileInfo>;
}>, options?: BulkUpdateOptions, onProgress?: (progress: BulkOperationProgress) => void): Promise<BulkUpdateResult[]>;
/**
 * Move multiple files to a folder
 */
declare function bulkMoveToFolder(client: ZiplineClient, fileIds: string[], folderId: string, concurrency?: number, onProgress?: (progress: BulkOperationProgress) => void): Promise<BulkUpdateResult[]>;
/**
 * Set expiration for multiple files
 */
declare function bulkSetExpiration(client: ZiplineClient, fileIds: string[], deletesAt: string, concurrency?: number, onProgress?: (progress: BulkOperationProgress) => void): Promise<BulkUpdateResult[]>;
/**
 * Download multiple files
 */
declare function bulkDownload(client: ZiplineClient, fileIds: string[], concurrency?: number, onProgress?: (progress: BulkOperationProgress) => void): Promise<Array<{
    fileId: string;
    blob: Blob | null;
    error?: Error;
}>>;
/**
 * Get statistics for bulk operations
 */
declare function getBulkStats(results: BulkUploadResult[] | BulkDeleteResult[] | BulkUpdateResult[]): {
    total: number;
    succeeded: number;
    failed: number;
    successRate: number;
};
/**
 * Filter results by success/failure
 */
declare function filterResults<T extends {
    success: boolean;
}>(results: T[], type: 'success' | 'failure'): T[];
/**
 * Group results by status
 */
declare function groupResults<T extends {
    success: boolean;
}>(results: T[]): {
    successful: T[];
    failed: T[];
};

/**
 * File Download Module for Zipline
 * Support for downloading files with progress tracking and resume capability
 */

interface DownloadOptions {
    /** Callback for download progress */
    onProgress?: (progress: DownloadProgress) => void;
    /** Custom filename for the download */
    filename?: string;
    /** Whether to automatically trigger browser download */
    autoDownload?: boolean;
}
interface DownloadProgress {
    loaded: number;
    total: number;
    percentage: number;
    speed: number;
    timeRemaining: number;
}
interface DownloadResult {
    blob: Blob;
    filename: string;
    size: number;
    type: string;
    url: string;
}
/**
 * Download a file by ID
 */
declare function downloadFile(client: ZiplineClient, fileId: string, options?: DownloadOptions): Promise<DownloadResult>;
/**
 * Download a file from URL with progress tracking
 */
declare function downloadFileFromUrl(url: string, filename: string, options?: DownloadOptions): Promise<DownloadResult>;
/**
 * Download multiple files as a zip (requires browser)
 */
declare function downloadMultipleAsZip(client: ZiplineClient, fileIds: string[], zipFilename?: string, onProgress?: (progress: {
    current: number;
    total: number;
    percentage: number;
}) => void): Promise<Blob>;
/**
 * Trigger browser download
 */
declare function triggerBrowserDownload(blob: Blob, filename: string): void;
/**
 * Download file in Node.js
 */
declare function downloadFileNode(client: ZiplineClient, fileId: string, outputPath: string, onProgress?: (progress: DownloadProgress) => void): Promise<void>;
/**
 * Get file as Base64 string
 */
declare function downloadFileAsBase64(client: ZiplineClient, fileId: string): Promise<{
    base64: string;
    mimeType: string;
}>;
/**
 * Get file as ArrayBuffer
 */
declare function downloadFileAsArrayBuffer(client: ZiplineClient, fileId: string): Promise<ArrayBuffer>;
/**
 * Get file as text
 */
declare function downloadFileAsText(client: ZiplineClient, fileId: string, encoding?: string): Promise<string>;
/**
 * Stream download (for large files in Node.js)
 */
declare function streamDownload(client: ZiplineClient, fileId: string, onChunk: (chunk: Uint8Array) => void | Promise<void>, onProgress?: (progress: DownloadProgress) => void): Promise<void>;
/**
 * Format download speed
 */
declare function formatSpeed(bytesPerSecond: number): string;
/**
 * Format time remaining
 */
declare function formatTimeRemaining(seconds: number): string;

/**
 * File Validation Utilities for Zipline
 * Comprehensive file validation before upload
 */
interface ValidationRule {
    name: string;
    validate: (file: File) => boolean | Promise<boolean>;
    message: string;
}
interface ValidationResult {
    valid: boolean;
    errors: string[];
    warnings: string[];
}
interface FileValidationOptions {
    maxSize?: number;
    minSize?: number;
    allowedTypes?: string[];
    allowedExtensions?: string[];
    disallowedExtensions?: string[];
    maxDimensions?: {
        width: number;
        height: number;
    };
    minDimensions?: {
        width: number;
        height: number;
    };
    maxDuration?: number;
    requireDimensions?: boolean;
    customRules?: ValidationRule[];
}
/**
 * Validate a single file
 */
declare function validateFile(file: File, options?: FileValidationOptions): Promise<ValidationResult>;
/**
 * Validate multiple files
 */
declare function validateFiles(files: File[], options?: FileValidationOptions): Promise<Map<File, ValidationResult>>;
/**
 * Filter valid files from a list
 */
declare function filterValidFiles(files: File[], options?: FileValidationOptions): Promise<{
    valid: File[];
    invalid: Array<{
        file: File;
        result: ValidationResult;
    }>;
}>;
/**
 * Get image dimensions
 */
declare function getImageDimensions(file: File): Promise<{
    width: number;
    height: number;
}>;
/**
 * Get video duration
 */
declare function getVideoDuration(file: File): Promise<number>;
/**
 * Get file extension
 */
declare function getFileExtension(filename: string): string;
/**
 * Check if file is an image
 */
declare function isImage(file: File): boolean;
/**
 * Check if file is a video
 */
declare function isVideo(file: File): boolean;
/**
 * Check if file is an audio
 */
declare function isAudio(file: File): boolean;
/**
 * Check if file is a document
 */
declare function isDocument(file: File): boolean;
/**
 * Common validation presets
 */
declare const ValidationPresets: {
    images: {
        allowedTypes: string[];
        maxSize: number;
    };
    videos: {
        allowedTypes: string[];
        maxSize: number;
    };
    documents: {
        allowedTypes: string[];
        maxSize: number;
    };
    archives: {
        allowedTypes: string[];
        maxSize: number;
    };
    avatars: {
        allowedTypes: string[];
        maxSize: number;
        maxDimensions: {
            width: number;
            height: number;
        };
        minDimensions: {
            width: number;
            height: number;
        };
    };
};
/**
 * Get file info summary
 */
declare function getFileInfo(file: File): {
    name: string;
    size: string;
    type: string;
    extension: string;
    lastModified: Date;
};
/**
 * Sanitize filename
 */
declare function sanitizeFilename(filename: string): string;
/**
 * Check file signature (magic numbers)
 */
declare function checkFileSignature(file: File): Promise<{
    matches: boolean;
    detectedType: string;
    declaredType: string;
}>;

/**
 * Image Processing Utilities for Zipline
 * Client-side image manipulation before upload
 */
interface ResizeOptions {
    maxWidth?: number;
    maxHeight?: number;
    maintainAspectRatio?: boolean;
    quality?: number;
    outputFormat?: 'jpeg' | 'png' | 'webp';
}
interface CropOptions {
    x: number;
    y: number;
    width: number;
    height: number;
    outputFormat?: 'jpeg' | 'png' | 'webp';
    quality?: number;
}
interface CompressOptions {
    quality?: number;
    maxWidth?: number;
    maxHeight?: number;
    outputFormat?: 'jpeg' | 'webp';
}
interface WatermarkOptions {
    text?: string;
    image?: File | Blob;
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
    opacity?: number;
    fontSize?: number;
    color?: string;
}
interface ImageInfo {
    width: number;
    height: number;
    aspectRatio: number;
    size: number;
    type: string;
}
/**
 * Resize an image
 */
declare function resizeImage(file: File, options?: ResizeOptions): Promise<Blob>;
/**
 * Crop an image
 */
declare function cropImage(file: File, options: CropOptions): Promise<Blob>;
/**
 * Compress an image
 */
declare function compressImage(file: File, options?: CompressOptions): Promise<Blob>;
/**
 * Add watermark to image
 */
declare function addWatermark(file: File, options?: WatermarkOptions): Promise<Blob>;
/**
 * Rotate an image
 */
declare function rotateImage(file: File, degrees: number): Promise<Blob>;
/**
 * Convert image format
 */
declare function convertImageFormat(file: File, format: 'jpeg' | 'png' | 'webp', quality?: number): Promise<Blob>;
/**
 * Get image information
 */
declare function getImageInfo(file: File): Promise<ImageInfo>;
/**
 * Generate thumbnail
 */
declare function generateThumbnail(file: File, size?: number): Promise<Blob>;
/**
 * Create image from canvas
 */
declare function canvasToBlob(canvas: HTMLCanvasElement, format?: 'jpeg' | 'png' | 'webp', quality?: number): Promise<Blob>;
/**
 * Apply grayscale filter
 */
declare function applyGrayscale(file: File): Promise<Blob>;
/**
 * Apply sepia filter
 */
declare function applySepia(file: File): Promise<Blob>;
/**
 * Adjust brightness
 */
declare function adjustBrightness(file: File, amount: number): Promise<Blob>;
/**
 * Apply custom filter
 */
declare function applyFilter(file: File, filter: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void): Promise<Blob>;
/**
 * Batch process images
 */
declare function batchProcessImages(files: File[], processor: (file: File) => Promise<Blob>, onProgress?: (current: number, total: number) => void): Promise<Blob[]>;

export { type BulkDeleteOptions, type BulkDeleteResult, type BulkOperationProgress, type BulkUpdateOptions, type BulkUpdateResult, type BulkUploadOptions, type BulkUploadResult, type CompressOptions, type CropOptions, type DownloadOptions, type DownloadProgress, type DownloadResult, type FileInfo, type FileValidationOptions, type Folder, type ImageInfo, type IncompleteFile, type PartialUploadChunkResponse, type PartialUploadInitResponse, type RecentFile, type ResizeOptions, type TokenInfo, type UploadOptions, type UploadResponse, type UserStats, ValidationPresets, type ValidationResult, type ValidationRule, type WatermarkOptions, ZiplineClient, type ZiplineConfig, type ZiplineError, type ZiplineFile, addWatermark, adjustBrightness, applyFilter, applyGrayscale, applySepia, batchProcessImages, batchUpload, bulkDelete, bulkDownload, bulkMoveToFolder, bulkSetExpiration, bulkUpdate, bulkUpload, canvasToBlob, checkFileSignature, compressImage, convertImageFormat, createDeletionDate, createZiplineClient, cropImage, downloadFile, downloadFileAsArrayBuffer, downloadFileAsBase64, downloadFileAsText, downloadFileFromUrl, downloadFileNode, downloadMultipleAsZip, filterResults, filterValidFiles, formatBytes, formatSpeed, formatTimeRemaining, generateThumbnail, getBulkStats, getFileExtension, getFileInfo, getImageDimensions, getImageInfo, getVideoDuration, groupResults, isAudio, isDocument, isImage, isVideo, parseRelativeTime, resizeImage, rotateImage, sanitizeFilename, streamDownload, triggerBrowserDownload, uploadLargeFile, validateFile, validateFiles };
