/**
 * Bulk Operations for Zipline
 * Advanced batch processing with retry, parallel uploads, and queue management
 */

import type { ZiplineClient } from './client';
import type { UploadResponse, UploadOptions, FileInfo, ZiplineError } from './types';

export interface BulkUploadOptions extends UploadOptions {
  /** Maximum number of concurrent uploads */
  concurrency?: number;
  /** Number of retry attempts on failure */
  retries?: number;
  /** Delay between retries in milliseconds */
  retryDelay?: number;
  /** Continue on error instead of stopping */
  continueOnError?: boolean;
}

export interface BulkUploadResult {
  file: File;
  success: boolean;
  result?: UploadResponse;
  error?: ZiplineError;
  retries: number;
}

export interface BulkDeleteOptions {
  /** Maximum number of concurrent deletions */
  concurrency?: number;
  /** Continue on error instead of stopping */
  continueOnError?: boolean;
}

export interface BulkDeleteResult {
  fileId: string;
  success: boolean;
  error?: ZiplineError;
}

export interface BulkUpdateOptions {
  /** Maximum number of concurrent updates */
  concurrency?: number;
  /** Continue on error instead of stopping */
  continueOnError?: boolean;
}

export interface BulkUpdateResult {
  fileId: string;
  success: boolean;
  result?: FileInfo;
  error?: ZiplineError;
}

export interface BulkOperationProgress {
  total: number;
  completed: number;
  succeeded: number;
  failed: number;
  pending: number;
  percentage: number;
}

/**
 * Queue manager for bulk operations
 */
class OperationQueue<T, R> {
  private queue: T[] = [];
  private processing = 0;
  private results: R[] = [];
  private readonly concurrency: number;

  constructor(items: T[], concurrency: number = 3) {
    this.queue = [...items];
    this.concurrency = concurrency;
  }

  async process(
    handler: (item: T, index: number) => Promise<R>,
    onProgress?: (progress: BulkOperationProgress) => void
  ): Promise<R[]> {
    const total = this.queue.length;
    let completed = 0;
    let succeeded = 0;
    let failed = 0;

    const processNext = async (): Promise<void> => {
      if (this.queue.length === 0) return;

      const item = this.queue.shift()!;
      const index = total - this.queue.length - 1;
      this.processing++;

      try {
        const result = await handler(item, index);
        this.results.push(result);
        succeeded++;
      } catch (error) {
        failed++;
        this.results.push(error as R);
      } finally {
        completed++;
        this.processing--;

        if (onProgress) {
          onProgress({
            total,
            completed,
            succeeded,
            failed,
            pending: this.queue.length + this.processing,
            percentage: (completed / total) * 100,
          });
        }

        if (this.queue.length > 0) {
          await processNext();
        }
      }
    };

    // Start concurrent processors
    const processors = Array(Math.min(this.concurrency, this.queue.length))
      .fill(null)
      .map(() => processNext());

    await Promise.all(processors);
    return this.results;
  }
}

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number): Promise<void> => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Upload multiple files with advanced options
 */
export async function bulkUpload(
  client: ZiplineClient,
  files: File[],
  options: BulkUploadOptions = {},
  onProgress?: (progress: BulkOperationProgress) => void
): Promise<BulkUploadResult[]> {
  const {
    concurrency = 3,
    retries = 2,
    retryDelay = 1000,
    continueOnError = true,
    ...uploadOptions
  } = options;

  const queue = new OperationQueue<File, BulkUploadResult>(files, concurrency);

  return queue.process(async (file) => {
    let lastError: ZiplineError | undefined;
    let attemptCount = 0;

    // Retry logic
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const result = await client.uploadFiles([file], uploadOptions) as UploadResponse;
        return {
          file,
          success: true,
          result,
          retries: attemptCount,
        };
      } catch (error) {
        lastError = error as ZiplineError;
        attemptCount++;

        if (attempt < retries) {
          await sleep(retryDelay * attempt);
        }
      }
    }

    // All retries failed
    if (!continueOnError) {
      throw lastError;
    }

    return {
      file,
      success: false,
      error: lastError,
      retries: attemptCount,
    };
  }, onProgress);
}

/**
 * Delete multiple files
 */
export async function bulkDelete(
  client: ZiplineClient,
  fileIds: string[],
  options: BulkDeleteOptions = {},
  onProgress?: (progress: BulkOperationProgress) => void
): Promise<BulkDeleteResult[]> {
  const { concurrency = 5, continueOnError = true } = options;

  const queue = new OperationQueue<string, BulkDeleteResult>(fileIds, concurrency);

  return queue.process(async (fileId) => {
    try {
      await client.deleteFile(fileId);
      return {
        fileId,
        success: true,
      };
    } catch (error) {
      if (!continueOnError) {
        throw error;
      }
      return {
        fileId,
        success: false,
        error: error as ZiplineError,
      };
    }
  }, onProgress);
}

/**
 * Update multiple files
 */
export async function bulkUpdate(
  client: ZiplineClient,
  updates: Array<{ fileId: string; data: Partial<FileInfo> }>,
  options: BulkUpdateOptions = {},
  onProgress?: (progress: BulkOperationProgress) => void
): Promise<BulkUpdateResult[]> {
  const { concurrency = 5, continueOnError = true } = options;

  const queue = new OperationQueue<typeof updates[0], BulkUpdateResult>(updates, concurrency);

  return queue.process(async (update) => {
    try {
      const result = await client.updateFile(update.fileId, update.data as any);
      return {
        fileId: update.fileId,
        success: true,
        result,
      };
    } catch (error) {
      if (!continueOnError) {
        throw error;
      }
      return {
        fileId: update.fileId,
        success: false,
        error: error as ZiplineError,
      };
    }
  }, onProgress);
}

/**
 * Move multiple files to a folder
 */
export async function bulkMoveToFolder(
  client: ZiplineClient,
  fileIds: string[],
  folderId: string,
  concurrency: number = 5,
  onProgress?: (progress: BulkOperationProgress) => void
): Promise<BulkUpdateResult[]> {
  return bulkUpdate(
    client,
    fileIds.map(fileId => ({
      fileId,
      data: { folderId },
    })),
    { concurrency },
    onProgress
  );
}

/**
 * Set expiration for multiple files
 */
export async function bulkSetExpiration(
  client: ZiplineClient,
  fileIds: string[],
  deletesAt: string,
  concurrency: number = 5,
  onProgress?: (progress: BulkOperationProgress) => void
): Promise<BulkUpdateResult[]> {
  return bulkUpdate(
    client,
    fileIds.map(fileId => ({
      fileId,
      data: { deletesAt },
    })),
    { concurrency },
    onProgress
  );
}

/**
 * Download multiple files
 */
export async function bulkDownload(
  client: ZiplineClient,
  fileIds: string[],
  concurrency: number = 3,
  onProgress?: (progress: BulkOperationProgress) => void
): Promise<Array<{ fileId: string; blob: Blob | null; error?: Error }>> {
  const queue = new OperationQueue<string, { fileId: string; blob: Blob | null; error?: Error }>(
    fileIds,
    concurrency
  );

  return queue.process(async (fileId) => {
    try {
      const fileInfo = await client.getFile(fileId);
      const response = await fetch(fileInfo.url);
      
      if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`);
      }

      const blob = await response.blob();
      return { fileId, blob };
    } catch (error) {
      return {
        fileId,
        blob: null,
        error: error as Error,
      };
    }
  }, onProgress);
}

/**
 * Get statistics for bulk operations
 */
export function getBulkStats(results: BulkUploadResult[] | BulkDeleteResult[] | BulkUpdateResult[]): {
  total: number;
  succeeded: number;
  failed: number;
  successRate: number;
} {
  const total = results.length;
  const succeeded = results.filter(r => r.success).length;
  const failed = total - succeeded;
  const successRate = total > 0 ? (succeeded / total) * 100 : 0;

  return {
    total,
    succeeded,
    failed,
    successRate,
  };
}

/**
 * Filter results by success/failure
 */
export function filterResults<T extends { success: boolean }>(
  results: T[],
  type: 'success' | 'failure'
): T[] {
  return results.filter(r => type === 'success' ? r.success : !r.success);
}

/**
 * Group results by status
 */
export function groupResults<T extends { success: boolean }>(results: T[]): {
  successful: T[];
  failed: T[];
} {
  return {
    successful: filterResults(results, 'success'),
    failed: filterResults(results, 'failure'),
  };
}
