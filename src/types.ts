/**
 * Type definitions for Zipline API
 */

export interface ZiplineConfig {
  baseUrl: string;
  token: string;
  defaultHeaders?: Record<string, string>;
}

export interface ZiplineFile {
  id: string;
  type: string;
  url: string;
  pending?: boolean;
}

export interface UploadResponse {
  files: ZiplineFile[];
  deletesAt?: string;
  assumedMimetypes?: boolean[];
}

export interface UploadOptions {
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

export interface FileInfo {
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

export interface UserStats {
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

export interface RecentFile {
  id: string;
  name: string;
  mimetype: string;
  url: string;
  createdAt: string;
  size: number;
}

export interface IncompleteFile {
  id: string;
  name: string;
  mimetype: string;
  size: number;
  chunks: number;
  chunksUploaded: number;
  createdAt: string;
}

export interface Folder {
  id: string;
  name: string;
  public: boolean;
  createdAt: string;
  userId: string;
}

export interface TokenInfo {
  token: string;
  createdAt: string;
  expiresAt?: string;
}

export interface ZiplineError {
  error: string;
  message?: string;
  statusCode: number;
}

export interface PartialUploadInitResponse {
  id: string;
  chunkSize: number;
  maxChunks: number;
}

export interface PartialUploadChunkResponse {
  chunksUploaded: number;
  chunksRemaining: number;
  complete: boolean;
  file?: ZiplineFile;
}
