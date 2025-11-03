/**
 * Helper functions for Zipline operations
 */

import type { ZiplineClient } from './client';
import type { ZiplineFile, UploadResponse, UploadOptions } from './types';

/**
 * Upload a large file in chunks
 * @param client - Zipline client instance
 * @param file - File to upload
 * @param chunkSize - Size of each chunk in bytes (default: 5MB)
 * @param onProgress - Progress callback
 */
export async function uploadLargeFile(
  client: ZiplineClient,
  file: File | Blob,
  chunkSize: number = 5 * 1024 * 1024,
  onProgress?: (progress: number, chunksUploaded: number, totalChunks: number) => void
): Promise<ZiplineFile> {
  const filename = file instanceof File ? file.name : 'file';
  const mimetype = file.type || 'application/octet-stream';

  // Initialize partial upload
  const init = await client.initPartialUpload(filename, file.size, mimetype);

  const totalChunks = Math.ceil(file.size / chunkSize);

  // Upload chunks
  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const chunk = file.slice(start, end);

    const result = await client.uploadPartialChunk(init.id, i, chunk);

    if (onProgress) {
      const progress = ((i + 1) / totalChunks) * 100;
      onProgress(progress, result.chunksUploaded, totalChunks);
    }

    if (result.complete && result.file) {
      return result.file;
    }
  }

  throw new Error('Upload completed but no file was returned');
}

/**
 * Batch upload multiple files with error handling
 * @param client - Zipline client instance
 * @param files - Files to upload
 * @param options - Upload options
 * @param onFileComplete - Callback for each completed file
 */
export async function batchUpload(
  client: ZiplineClient,
  files: File[],
  options: UploadOptions = {},
  onFileComplete?: (file: File, result: UploadResponse | Error) => void
): Promise<Array<{ file: File; result: UploadResponse | Error }>> {
  const results: Array<{ file: File; result: UploadResponse | Error }> = [];

  for (const file of files) {
    try {
      const result = await client.uploadFiles([file], options) as UploadResponse;
      results.push({ file, result });
      onFileComplete?.(file, result);
    } catch (error) {
      results.push({ file, result: error as Error });
      onFileComplete?.(file, error as Error);
    }
  }

  return results;
}
