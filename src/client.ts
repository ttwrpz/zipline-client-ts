/**
 * Zipline API Client
 */

import type {
  ZiplineConfig,
  ZiplineError,
  UploadResponse,
  UploadOptions,
  FileInfo,
  UserStats,
  RecentFile,
  IncompleteFile,
  Folder,
  TokenInfo,
  PartialUploadInitResponse,
  PartialUploadChunkResponse,
} from './types';

export class ZiplineClient {
  private config: ZiplineConfig;

  constructor(config: ZiplineConfig) {
    this.config = {
      ...config,
      baseUrl: config.baseUrl.replace(/\/$/, ''), // Remove trailing slash
    };
  }

  /**
   * Make a request to the Zipline API
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Authorization': this.config.token,
      ...this.config.defaultHeaders,
      ...options.headers as Record<string, string>,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        error: 'Unknown error',
        message: response.statusText,
      }));

      throw {
        ...errorData,
        statusCode: response.status,
      } as ZiplineError;
    }

    // Handle text responses (when No-JSON header is used)
    const contentType = response.headers.get('content-type');
    if (contentType?.includes('text/plain')) {
      return (await response.text()) as T;
    }

    return response.json();
  }

  // ==================== Upload Methods ====================

  /**
   * Upload one or more files to Zipline
   * @param files - File objects or file paths to upload
   * @param options - Upload options
   */
  async uploadFiles(
    files: File[] | Blob[],
    options: UploadOptions = {}
  ): Promise<UploadResponse | string> {
    const formData = new FormData();

    // Add files to form data
    files.forEach((file) => {
      formData.append('file', file);
    });

    // Build headers from options
    const headers: Record<string, string> = {};

    if (options.deletesAt) {
      headers['X-Zipline-Deletes-At'] = options.deletesAt;
    }
    if (options.imageCompressionPercent !== undefined) {
      headers['X-Zipline-Image-Compression-Percent'] = options.imageCompressionPercent.toString();
    }
    if (options.domain) {
      headers['X-Zipline-Domain'] = options.domain;
    }
    if (options.folderId) {
      headers['X-Zipline-Folder'] = options.folderId;
    }
    if (options.format) {
      headers['X-Zipline-Format'] = options.format;
    }
    if (options.filename) {
      headers['X-Zipline-Filename'] = options.filename;
    }
    if (options.password) {
      headers['X-Zipline-Password'] = options.password;
    }
    if (options.maxViews !== undefined) {
      headers['X-Zipline-Max-Views'] = options.maxViews.toString();
    }
    if (options.removeGps) {
      headers['X-Zipline-Remove-GPS'] = 'true';
    }
    if (options.noJson) {
      headers['No-JSON'] = 'true';
    }
    if (options.embedTitle) {
      headers['X-Zipline-Embed-Title'] = options.embedTitle;
    }
    if (options.embedDescription) {
      headers['X-Zipline-Embed-Description'] = options.embedDescription;
    }
    if (options.embedColor) {
      headers['X-Zipline-Embed-Color'] = options.embedColor;
    }
    if (options.embedSiteName) {
      headers['X-Zipline-Embed-Site-Name'] = options.embedSiteName;
    }

    return this.request<UploadResponse | string>('/api/upload', {
      method: 'POST',
      headers,
      body: formData,
    });
  }

  /**
   * Initialize a partial (chunked) upload for large files
   * @param filename - Name of the file
   * @param size - Total size of the file in bytes
   * @param mimetype - MIME type of the file
   */
  async initPartialUpload(
    filename: string,
    size: number,
    mimetype: string
  ): Promise<PartialUploadInitResponse> {
    return this.request<PartialUploadInitResponse>('/api/upload/partial', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filename,
        size,
        mimetype,
      }),
    });
  }

  /**
   * Upload a chunk of a partial upload
   * @param uploadId - The upload ID from initPartialUpload
   * @param chunkIndex - The index of the chunk (0-based)
   * @param chunk - The chunk data
   */
  async uploadPartialChunk(
    uploadId: string,
    chunkIndex: number,
    chunk: Blob
  ): Promise<PartialUploadChunkResponse> {
    const formData = new FormData();
    formData.append('chunk', chunk);

    return this.request<PartialUploadChunkResponse>(
      `/api/upload/partial/${uploadId}/${chunkIndex}`,
      {
        method: 'POST',
        body: formData,
      }
    );
  }

  // ==================== User Methods ====================

  /**
   * Get or regenerate the user's upload token
   * @param regenerate - Whether to regenerate the token
   */
  async getUserToken(regenerate: boolean = false): Promise<TokenInfo> {
    const method = regenerate ? 'PATCH' : 'GET';
    return this.request<TokenInfo>('/api/user/token', { method });
  }

  /**
   * Get recent files uploaded by the user
   * @param limit - Number of files to return (default: 10)
   */
  async getRecentFiles(limit: number = 10): Promise<RecentFile[]> {
    return this.request<RecentFile[]>(`/api/user/recent?limit=${limit}`);
  }

  /**
   * Get user statistics (file count, total size, etc.)
   */
  async getUserStats(): Promise<UserStats> {
    return this.request<UserStats>('/api/user/stats');
  }

  /**
   * Get all incomplete (partial) uploads for the user
   */
  async getIncompleteFiles(): Promise<IncompleteFile[]> {
    return this.request<IncompleteFile[]>('/api/user/files/incomplete');
  }

  // ==================== File Methods ====================

  /**
   * Get information about a specific file
   * @param fileId - The file ID
   */
  async getFile(fileId: string): Promise<FileInfo> {
    return this.request<FileInfo>(`/api/user/files/${fileId}`);
  }

  /**
   * Delete a file
   * @param fileId - The file ID
   */
  async deleteFile(fileId: string): Promise<void> {
    return this.request<void>(`/api/user/files/${fileId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update file metadata
   * @param fileId - The file ID
   * @param updates - File updates
   */
  async updateFile(
    fileId: string,
    updates: Partial<{
      name: string;
      deletesAt: string;
      maxViews: number;
      password: string;
    }>
  ): Promise<FileInfo> {
    return this.request<FileInfo>(`/api/user/files/${fileId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
  }

  /**
   * Get all files for the user
   * @param folderId - Optional folder ID to filter by
   * @param page - Page number (default: 1)
   * @param limit - Files per page (default: 50)
   */
  async listFiles(
    folderId?: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ files: FileInfo[]; count: number; pages: number }> {
    let url = `/api/user/files?page=${page}&limit=${limit}`;
    if (folderId) {
      url += `&folderId=${folderId}`;
    }
    return this.request(url);
  }

  // ==================== Folder Methods ====================

  /**
   * Get all folders for the user
   */
  async listFolders(): Promise<Folder[]> {
    return this.request<Folder[]>('/api/user/folders');
  }

  /**
   * Create a new folder
   * @param name - Folder name
   * @param isPublic - Whether the folder is public
   */
  async createFolder(name: string, isPublic: boolean = false): Promise<Folder> {
    return this.request<Folder>('/api/user/folders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, public: isPublic }),
    });
  }

  /**
   * Get a specific folder
   * @param folderId - The folder ID
   */
  async getFolder(folderId: string): Promise<Folder> {
    return this.request<Folder>(`/api/user/folders/${folderId}`);
  }

  /**
   * Update a folder
   * @param folderId - The folder ID
   * @param updates - Folder updates
   */
  async updateFolder(
    folderId: string,
    updates: Partial<{ name: string; public: boolean }>
  ): Promise<Folder> {
    return this.request<Folder>(`/api/user/folders/${folderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete a folder
   * @param folderId - The folder ID
   */
  async deleteFolder(folderId: string): Promise<void> {
    return this.request<void>(`/api/user/folders/${folderId}`, {
      method: 'DELETE',
    });
  }

  // ==================== Utility Methods ====================

  /**
   * Check if the API is accessible and healthy
   */
  async healthCheck(): Promise<{ ok: boolean }> {
    return this.request<{ ok: boolean }>('/api/healthcheck');
  }

  /**
   * Get version information
   */
  async getVersion(): Promise<{ version: string; releaseDate: string }> {
    return this.request('/api/version');
  }

  /**
   * Get public statistics (if enabled)
   */
  async getPublicStats(): Promise<{
    count: number;
    size: number;
    typesCount: Record<string, number>;
  }> {
    return this.request('/api/stats');
  }
}

/**
 * Create a Zipline client instance
 */
export function createZiplineClient(config: ZiplineConfig): ZiplineClient {
  return new ZiplineClient(config);
}
