/**
 * File Download Module for Zipline
 * Support for downloading files with progress tracking and resume capability
 */

import type { ZiplineClient } from './client';

export interface DownloadOptions {
  /** Callback for download progress */
  onProgress?: (progress: DownloadProgress) => void;
  /** Custom filename for the download */
  filename?: string;
  /** Whether to automatically trigger browser download */
  autoDownload?: boolean;
}

export interface DownloadProgress {
  loaded: number;
  total: number;
  percentage: number;
  speed: number; // bytes per second
  timeRemaining: number; // seconds
}

export interface DownloadResult {
  blob: Blob;
  filename: string;
  size: number;
  type: string;
  url: string;
}

/**
 * Download a file by ID
 */
export async function downloadFile(
  client: ZiplineClient,
  fileId: string,
  options: DownloadOptions = {}
): Promise<DownloadResult> {
  // Get file information
  const fileInfo = await client.getFile(fileId);
  
  return downloadFileFromUrl(
    fileInfo.url,
    options.filename || fileInfo.name,
    options
  );
}

/**
 * Download a file from URL with progress tracking
 */
export async function downloadFileFromUrl(
  url: string,
  filename: string,
  options: DownloadOptions = {}
): Promise<DownloadResult> {
  const { onProgress, autoDownload = false } = options;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }

  const contentLength = response.headers.get('content-length');
  const total = contentLength ? parseInt(contentLength, 10) : 0;

  if (!response.body) {
    throw new Error('Response body is null');
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  let startTime = Date.now();

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    chunks.push(value);
    loaded += value.length;

    if (onProgress && total > 0) {
      const elapsed = (Date.now() - startTime) / 1000;
      const speed = loaded / elapsed;
      const remaining = (total - loaded) / speed;

      onProgress({
        loaded,
        total,
        percentage: (loaded / total) * 100,
        speed,
        timeRemaining: remaining,
      });
    }
  }

  // Combine chunks into blob
  const blob = new Blob(chunks as BlobPart[], {
    type: response.headers.get('content-type') || 'application/octet-stream',
  });

  const result: DownloadResult = {
    blob,
    filename,
    size: loaded,
    type: blob.type,
    url,
  };

  // Trigger browser download if requested
  if (autoDownload && typeof window !== 'undefined') {
    triggerBrowserDownload(blob, filename);
  }

  return result;
}

/**
 * Download multiple files as a zip (requires browser)
 */
export async function downloadMultipleAsZip(
  client: ZiplineClient,
  fileIds: string[],
  zipFilename: string = 'files.zip',
  onProgress?: (progress: { current: number; total: number; percentage: number }) => void
): Promise<Blob> {
  // Check if JSZip is available
  if (typeof window === 'undefined') {
    throw new Error('downloadMultipleAsZip requires a browser environment');
  }

  // Dynamic import of JSZip (user needs to install it)
  let JSZip: any;
  try {
    // @ts-ignore
    JSZip = (await import('jszip')).default;
  } catch {
    throw new Error('JSZip is required for zip downloads. Install with: npm install jszip');
  }

  const zip = new JSZip();
  const total = fileIds.length;

  for (let i = 0; i < fileIds.length; i++) {
    const fileId = fileIds[i];
    
    try {
      const fileInfo = await client.getFile(fileId);
      const response = await fetch(fileInfo.url);
      const blob = await response.blob();
      
      zip.file(fileInfo.name, blob);

      if (onProgress) {
        onProgress({
          current: i + 1,
          total,
          percentage: ((i + 1) / total) * 100,
        });
      }
    } catch (error) {
      console.error(`Failed to download file ${fileId}:`, error);
    }
  }

  return zip.generateAsync({ type: 'blob' });
}

/**
 * Trigger browser download
 */
export function triggerBrowserDownload(blob: Blob, filename: string): void {
  if (typeof window === 'undefined') {
    throw new Error('triggerBrowserDownload requires a browser environment');
  }

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * Download file in Node.js
 */
export async function downloadFileNode(
  client: ZiplineClient,
  fileId: string,
  outputPath: string,
  onProgress?: (progress: DownloadProgress) => void
): Promise<void> {
  if (typeof window !== 'undefined') {
    throw new Error('downloadFileNode is for Node.js environments only');
  }

  const fs = await import('fs');
  const { pipeline } = await import('stream/promises');
  
  const fileInfo = await client.getFile(fileId);
  const response = await fetch(fileInfo.url);

  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }

  if (!response.body) {
    throw new Error('Response body is null');
  }

  const contentLength = response.headers.get('content-length');
  const total = contentLength ? parseInt(contentLength, 10) : 0;
  
  const writeStream = fs.createWriteStream(outputPath);
  let loaded = 0;
  let startTime = Date.now();

  // Convert web stream to Node stream
  const nodeStream = response.body as any;
  
  nodeStream.on('data', (chunk: Buffer) => {
    loaded += chunk.length;

    if (onProgress && total > 0) {
      const elapsed = (Date.now() - startTime) / 1000;
      const speed = loaded / elapsed;
      const remaining = (total - loaded) / speed;

      onProgress({
        loaded,
        total,
        percentage: (loaded / total) * 100,
        speed,
        timeRemaining: remaining,
      });
    }
  });

  await pipeline(nodeStream, writeStream);
}

/**
 * Get file as Base64 string
 */
export async function downloadFileAsBase64(
  client: ZiplineClient,
  fileId: string
): Promise<{ base64: string; mimeType: string }> {
  const result = await downloadFile(client, fileId);
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve({
        base64,
        mimeType: result.type,
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(result.blob);
  });
}

/**
 * Get file as ArrayBuffer
 */
export async function downloadFileAsArrayBuffer(
  client: ZiplineClient,
  fileId: string
): Promise<ArrayBuffer> {
  const result = await downloadFile(client, fileId);
  return result.blob.arrayBuffer();
}

/**
 * Get file as text
 */
export async function downloadFileAsText(
  client: ZiplineClient,
  fileId: string,
  encoding: string = 'utf-8'
): Promise<string> {
  const result = await downloadFile(client, fileId);
  return result.blob.text();
}

/**
 * Stream download (for large files in Node.js)
 */
export async function streamDownload(
  client: ZiplineClient,
  fileId: string,
  onChunk: (chunk: Uint8Array) => void | Promise<void>,
  onProgress?: (progress: DownloadProgress) => void
): Promise<void> {
  const fileInfo = await client.getFile(fileId);
  const response = await fetch(fileInfo.url);

  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }

  if (!response.body) {
    throw new Error('Response body is null');
  }

  const contentLength = response.headers.get('content-length');
  const total = contentLength ? parseInt(contentLength, 10) : 0;
  const reader = response.body.getReader();
  let loaded = 0;
  let startTime = Date.now();

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    await onChunk(value);
    loaded += value.length;

    if (onProgress && total > 0) {
      const elapsed = (Date.now() - startTime) / 1000;
      const speed = loaded / elapsed;
      const remaining = (total - loaded) / speed;

      onProgress({
        loaded,
        total,
        percentage: (loaded / total) * 100,
        speed,
        timeRemaining: remaining,
      });
    }
  }
}

/**
 * Format download speed
 */
export function formatSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond < 1024) {
    return `${bytesPerSecond.toFixed(0)} B/s`;
  } else if (bytesPerSecond < 1024 * 1024) {
    return `${(bytesPerSecond / 1024).toFixed(2)} KB/s`;
  } else {
    return `${(bytesPerSecond / (1024 * 1024)).toFixed(2)} MB/s`;
  }
}

/**
 * Format time remaining
 */
export function formatTimeRemaining(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  } else if (seconds < 3600) {
    return `${Math.round(seconds / 60)}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
}
