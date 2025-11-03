"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ValidationPresets: () => ValidationPresets,
  ZiplineClient: () => ZiplineClient,
  addWatermark: () => addWatermark,
  adjustBrightness: () => adjustBrightness,
  applyFilter: () => applyFilter,
  applyGrayscale: () => applyGrayscale,
  applySepia: () => applySepia,
  batchProcessImages: () => batchProcessImages,
  batchUpload: () => batchUpload,
  bulkDelete: () => bulkDelete,
  bulkDownload: () => bulkDownload,
  bulkMoveToFolder: () => bulkMoveToFolder,
  bulkSetExpiration: () => bulkSetExpiration,
  bulkUpdate: () => bulkUpdate,
  bulkUpload: () => bulkUpload,
  canvasToBlob: () => canvasToBlob,
  checkFileSignature: () => checkFileSignature,
  compressImage: () => compressImage,
  convertImageFormat: () => convertImageFormat,
  createDeletionDate: () => createDeletionDate,
  createZiplineClient: () => createZiplineClient,
  cropImage: () => cropImage,
  downloadFile: () => downloadFile,
  downloadFileAsArrayBuffer: () => downloadFileAsArrayBuffer,
  downloadFileAsBase64: () => downloadFileAsBase64,
  downloadFileAsText: () => downloadFileAsText,
  downloadFileFromUrl: () => downloadFileFromUrl,
  downloadFileNode: () => downloadFileNode,
  downloadMultipleAsZip: () => downloadMultipleAsZip,
  filterResults: () => filterResults,
  filterValidFiles: () => filterValidFiles,
  formatBytes: () => formatBytes,
  formatSpeed: () => formatSpeed,
  formatTimeRemaining: () => formatTimeRemaining,
  generateThumbnail: () => generateThumbnail,
  getBulkStats: () => getBulkStats,
  getFileExtension: () => getFileExtension,
  getFileInfo: () => getFileInfo,
  getImageDimensions: () => getImageDimensions,
  getImageInfo: () => getImageInfo,
  getVideoDuration: () => getVideoDuration,
  groupResults: () => groupResults,
  isAudio: () => isAudio,
  isDocument: () => isDocument,
  isImage: () => isImage,
  isVideo: () => isVideo,
  parseRelativeTime: () => parseRelativeTime,
  resizeImage: () => resizeImage,
  rotateImage: () => rotateImage,
  sanitizeFilename: () => sanitizeFilename,
  streamDownload: () => streamDownload,
  triggerBrowserDownload: () => triggerBrowserDownload,
  uploadLargeFile: () => uploadLargeFile,
  validateFile: () => validateFile,
  validateFiles: () => validateFiles
});
module.exports = __toCommonJS(index_exports);

// src/client.ts
var ZiplineClient = class {
  constructor(config) {
    this.config = {
      ...config,
      baseUrl: config.baseUrl.replace(/\/$/, "")
      // Remove trailing slash
    };
  }
  /**
   * Make a request to the Zipline API
   */
  async request(endpoint, options = {}) {
    const url = `${this.config.baseUrl}${endpoint}`;
    const headers = {
      "Authorization": this.config.token,
      ...this.config.defaultHeaders,
      ...options.headers
    };
    const response = await fetch(url, {
      ...options,
      headers
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        error: "Unknown error",
        message: response.statusText
      }));
      throw {
        ...errorData,
        statusCode: response.status
      };
    }
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("text/plain")) {
      return await response.text();
    }
    return response.json();
  }
  // ==================== Upload Methods ====================
  /**
   * Upload one or more files to Zipline
   * @param files - File objects or file paths to upload
   * @param options - Upload options
   */
  async uploadFiles(files, options = {}) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("file", file);
    });
    const headers = {};
    if (options.deletesAt) {
      headers["X-Zipline-Deletes-At"] = options.deletesAt;
    }
    if (options.imageCompressionPercent !== void 0) {
      headers["X-Zipline-Image-Compression-Percent"] = options.imageCompressionPercent.toString();
    }
    if (options.domain) {
      headers["X-Zipline-Domain"] = options.domain;
    }
    if (options.folderId) {
      headers["X-Zipline-Folder"] = options.folderId;
    }
    if (options.format) {
      headers["X-Zipline-Format"] = options.format;
    }
    if (options.filename) {
      headers["X-Zipline-Filename"] = options.filename;
    }
    if (options.password) {
      headers["X-Zipline-Password"] = options.password;
    }
    if (options.maxViews !== void 0) {
      headers["X-Zipline-Max-Views"] = options.maxViews.toString();
    }
    if (options.removeGps) {
      headers["X-Zipline-Remove-GPS"] = "true";
    }
    if (options.noJson) {
      headers["No-JSON"] = "true";
    }
    if (options.embedTitle) {
      headers["X-Zipline-Embed-Title"] = options.embedTitle;
    }
    if (options.embedDescription) {
      headers["X-Zipline-Embed-Description"] = options.embedDescription;
    }
    if (options.embedColor) {
      headers["X-Zipline-Embed-Color"] = options.embedColor;
    }
    if (options.embedSiteName) {
      headers["X-Zipline-Embed-Site-Name"] = options.embedSiteName;
    }
    return this.request("/api/upload", {
      method: "POST",
      headers,
      body: formData
    });
  }
  /**
   * Initialize a partial (chunked) upload for large files
   * @param filename - Name of the file
   * @param size - Total size of the file in bytes
   * @param mimetype - MIME type of the file
   */
  async initPartialUpload(filename, size, mimetype) {
    return this.request("/api/upload/partial", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        filename,
        size,
        mimetype
      })
    });
  }
  /**
   * Upload a chunk of a partial upload
   * @param uploadId - The upload ID from initPartialUpload
   * @param chunkIndex - The index of the chunk (0-based)
   * @param chunk - The chunk data
   */
  async uploadPartialChunk(uploadId, chunkIndex, chunk) {
    const formData = new FormData();
    formData.append("chunk", chunk);
    return this.request(
      `/api/upload/partial/${uploadId}/${chunkIndex}`,
      {
        method: "POST",
        body: formData
      }
    );
  }
  // ==================== User Methods ====================
  /**
   * Get or regenerate the user's upload token
   * @param regenerate - Whether to regenerate the token
   */
  async getUserToken(regenerate = false) {
    const method = regenerate ? "PATCH" : "GET";
    return this.request("/api/user/token", { method });
  }
  /**
   * Get recent files uploaded by the user
   * @param limit - Number of files to return (default: 10)
   */
  async getRecentFiles(limit = 10) {
    return this.request(`/api/user/recent?limit=${limit}`);
  }
  /**
   * Get user statistics (file count, total size, etc.)
   */
  async getUserStats() {
    return this.request("/api/user/stats");
  }
  /**
   * Get all incomplete (partial) uploads for the user
   */
  async getIncompleteFiles() {
    return this.request("/api/user/files/incomplete");
  }
  // ==================== File Methods ====================
  /**
   * Get information about a specific file
   * @param fileId - The file ID
   */
  async getFile(fileId) {
    return this.request(`/api/user/files/${fileId}`);
  }
  /**
   * Delete a file
   * @param fileId - The file ID
   */
  async deleteFile(fileId) {
    return this.request(`/api/user/files/${fileId}`, {
      method: "DELETE"
    });
  }
  /**
   * Update file metadata
   * @param fileId - The file ID
   * @param updates - File updates
   */
  async updateFile(fileId, updates) {
    return this.request(`/api/user/files/${fileId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updates)
    });
  }
  /**
   * Get all files for the user
   * @param folderId - Optional folder ID to filter by
   * @param page - Page number (default: 1)
   * @param limit - Files per page (default: 50)
   */
  async listFiles(folderId, page = 1, limit = 50) {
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
  async listFolders() {
    return this.request("/api/user/folders");
  }
  /**
   * Create a new folder
   * @param name - Folder name
   * @param isPublic - Whether the folder is public
   */
  async createFolder(name, isPublic = false) {
    return this.request("/api/user/folders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, public: isPublic })
    });
  }
  /**
   * Get a specific folder
   * @param folderId - The folder ID
   */
  async getFolder(folderId) {
    return this.request(`/api/user/folders/${folderId}`);
  }
  /**
   * Update a folder
   * @param folderId - The folder ID
   * @param updates - Folder updates
   */
  async updateFolder(folderId, updates) {
    return this.request(`/api/user/folders/${folderId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updates)
    });
  }
  /**
   * Delete a folder
   * @param folderId - The folder ID
   */
  async deleteFolder(folderId) {
    return this.request(`/api/user/folders/${folderId}`, {
      method: "DELETE"
    });
  }
  // ==================== Utility Methods ====================
  /**
   * Check if the API is accessible and healthy
   */
  async healthCheck() {
    return this.request("/api/healthcheck");
  }
  /**
   * Get version information
   */
  async getVersion() {
    return this.request("/api/version");
  }
  /**
   * Get public statistics (if enabled)
   */
  async getPublicStats() {
    return this.request("/api/stats");
  }
};
function createZiplineClient(config) {
  return new ZiplineClient(config);
}

// src/helpers.ts
async function uploadLargeFile(client, file, chunkSize = 5 * 1024 * 1024, onProgress) {
  const filename = file instanceof File ? file.name : "file";
  const mimetype = file.type || "application/octet-stream";
  const init = await client.initPartialUpload(filename, file.size, mimetype);
  const totalChunks = Math.ceil(file.size / chunkSize);
  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const chunk = file.slice(start, end);
    const result = await client.uploadPartialChunk(init.id, i, chunk);
    if (onProgress) {
      const progress = (i + 1) / totalChunks * 100;
      onProgress(progress, result.chunksUploaded, totalChunks);
    }
    if (result.complete && result.file) {
      return result.file;
    }
  }
  throw new Error("Upload completed but no file was returned");
}
async function batchUpload(client, files, options = {}, onFileComplete) {
  const results = [];
  for (const file of files) {
    try {
      const result = await client.uploadFiles([file], options);
      results.push({ file, result });
      onFileComplete?.(file, result);
    } catch (error) {
      results.push({ file, result: error });
      onFileComplete?.(file, error);
    }
  }
  return results;
}

// src/utils.ts
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}
function parseRelativeTime(timeStr) {
  const units = {
    s: 1e3,
    m: 60 * 1e3,
    h: 60 * 60 * 1e3,
    d: 24 * 60 * 60 * 1e3,
    w: 7 * 24 * 60 * 60 * 1e3
  };
  const match = timeStr.match(/^(\d+)([smhdw])$/);
  if (!match) {
    throw new Error("Invalid time format. Use format like: 1d, 2h, 30m");
  }
  const [, amount, unit] = match;
  return parseInt(amount) * units[unit];
}
function createDeletionDate(value) {
  if (value instanceof Date) {
    return `date=${value.toISOString()}`;
  }
  return value;
}

// src/bulk.ts
var OperationQueue = class {
  constructor(items, concurrency = 3) {
    this.queue = [];
    this.processing = 0;
    this.results = [];
    this.queue = [...items];
    this.concurrency = concurrency;
  }
  async process(handler, onProgress) {
    const total = this.queue.length;
    let completed = 0;
    let succeeded = 0;
    let failed = 0;
    const processNext = async () => {
      if (this.queue.length === 0) return;
      const item = this.queue.shift();
      const index = total - this.queue.length - 1;
      this.processing++;
      try {
        const result = await handler(item, index);
        this.results.push(result);
        succeeded++;
      } catch (error) {
        failed++;
        this.results.push(error);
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
            percentage: completed / total * 100
          });
        }
        if (this.queue.length > 0) {
          await processNext();
        }
      }
    };
    const processors = Array(Math.min(this.concurrency, this.queue.length)).fill(null).map(() => processNext());
    await Promise.all(processors);
    return this.results;
  }
};
var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function bulkUpload(client, files, options = {}, onProgress) {
  const {
    concurrency = 3,
    retries = 2,
    retryDelay = 1e3,
    continueOnError = true,
    ...uploadOptions
  } = options;
  const queue = new OperationQueue(files, concurrency);
  return queue.process(async (file) => {
    let lastError;
    let attemptCount = 0;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const result = await client.uploadFiles([file], uploadOptions);
        return {
          file,
          success: true,
          result,
          retries: attemptCount
        };
      } catch (error) {
        lastError = error;
        attemptCount++;
        if (attempt < retries) {
          await sleep(retryDelay * attempt);
        }
      }
    }
    if (!continueOnError) {
      throw lastError;
    }
    return {
      file,
      success: false,
      error: lastError,
      retries: attemptCount
    };
  }, onProgress);
}
async function bulkDelete(client, fileIds, options = {}, onProgress) {
  const { concurrency = 5, continueOnError = true } = options;
  const queue = new OperationQueue(fileIds, concurrency);
  return queue.process(async (fileId) => {
    try {
      await client.deleteFile(fileId);
      return {
        fileId,
        success: true
      };
    } catch (error) {
      if (!continueOnError) {
        throw error;
      }
      return {
        fileId,
        success: false,
        error
      };
    }
  }, onProgress);
}
async function bulkUpdate(client, updates, options = {}, onProgress) {
  const { concurrency = 5, continueOnError = true } = options;
  const queue = new OperationQueue(updates, concurrency);
  return queue.process(async (update) => {
    try {
      const result = await client.updateFile(update.fileId, update.data);
      return {
        fileId: update.fileId,
        success: true,
        result
      };
    } catch (error) {
      if (!continueOnError) {
        throw error;
      }
      return {
        fileId: update.fileId,
        success: false,
        error
      };
    }
  }, onProgress);
}
async function bulkMoveToFolder(client, fileIds, folderId, concurrency = 5, onProgress) {
  return bulkUpdate(
    client,
    fileIds.map((fileId) => ({
      fileId,
      data: { folderId }
    })),
    { concurrency },
    onProgress
  );
}
async function bulkSetExpiration(client, fileIds, deletesAt, concurrency = 5, onProgress) {
  return bulkUpdate(
    client,
    fileIds.map((fileId) => ({
      fileId,
      data: { deletesAt }
    })),
    { concurrency },
    onProgress
  );
}
async function bulkDownload(client, fileIds, concurrency = 3, onProgress) {
  const queue = new OperationQueue(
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
        error
      };
    }
  }, onProgress);
}
function getBulkStats(results) {
  const total = results.length;
  const succeeded = results.filter((r) => r.success).length;
  const failed = total - succeeded;
  const successRate = total > 0 ? succeeded / total * 100 : 0;
  return {
    total,
    succeeded,
    failed,
    successRate
  };
}
function filterResults(results, type) {
  return results.filter((r) => type === "success" ? r.success : !r.success);
}
function groupResults(results) {
  return {
    successful: filterResults(results, "success"),
    failed: filterResults(results, "failure")
  };
}

// src/download.ts
async function downloadFile(client, fileId, options = {}) {
  const fileInfo = await client.getFile(fileId);
  return downloadFileFromUrl(
    fileInfo.url,
    options.filename || fileInfo.name,
    options
  );
}
async function downloadFileFromUrl(url, filename, options = {}) {
  const { onProgress, autoDownload = false } = options;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }
  const contentLength = response.headers.get("content-length");
  const total = contentLength ? parseInt(contentLength, 10) : 0;
  if (!response.body) {
    throw new Error("Response body is null");
  }
  const reader = response.body.getReader();
  const chunks = [];
  let loaded = 0;
  let startTime = Date.now();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    if (onProgress && total > 0) {
      const elapsed = (Date.now() - startTime) / 1e3;
      const speed = loaded / elapsed;
      const remaining = (total - loaded) / speed;
      onProgress({
        loaded,
        total,
        percentage: loaded / total * 100,
        speed,
        timeRemaining: remaining
      });
    }
  }
  const blob = new Blob(chunks, {
    type: response.headers.get("content-type") || "application/octet-stream"
  });
  const result = {
    blob,
    filename,
    size: loaded,
    type: blob.type,
    url
  };
  if (autoDownload && typeof window !== "undefined") {
    triggerBrowserDownload(blob, filename);
  }
  return result;
}
async function downloadMultipleAsZip(client, fileIds, zipFilename = "files.zip", onProgress) {
  if (typeof window === "undefined") {
    throw new Error("downloadMultipleAsZip requires a browser environment");
  }
  let JSZip;
  try {
    JSZip = (await import("jszip")).default;
  } catch {
    throw new Error("JSZip is required for zip downloads. Install with: npm install jszip");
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
          percentage: (i + 1) / total * 100
        });
      }
    } catch (error) {
      console.error(`Failed to download file ${fileId}:`, error);
    }
  }
  return zip.generateAsync({ type: "blob" });
}
function triggerBrowserDownload(blob, filename) {
  if (typeof window === "undefined") {
    throw new Error("triggerBrowserDownload requires a browser environment");
  }
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
async function downloadFileNode(client, fileId, outputPath, onProgress) {
  if (typeof window !== "undefined") {
    throw new Error("downloadFileNode is for Node.js environments only");
  }
  const fs = await import("fs");
  const { pipeline } = await import("stream/promises");
  const fileInfo = await client.getFile(fileId);
  const response = await fetch(fileInfo.url);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }
  if (!response.body) {
    throw new Error("Response body is null");
  }
  const contentLength = response.headers.get("content-length");
  const total = contentLength ? parseInt(contentLength, 10) : 0;
  const writeStream = fs.createWriteStream(outputPath);
  let loaded = 0;
  let startTime = Date.now();
  const nodeStream = response.body;
  nodeStream.on("data", (chunk) => {
    loaded += chunk.length;
    if (onProgress && total > 0) {
      const elapsed = (Date.now() - startTime) / 1e3;
      const speed = loaded / elapsed;
      const remaining = (total - loaded) / speed;
      onProgress({
        loaded,
        total,
        percentage: loaded / total * 100,
        speed,
        timeRemaining: remaining
      });
    }
  });
  await pipeline(nodeStream, writeStream);
}
async function downloadFileAsBase64(client, fileId) {
  const result = await downloadFile(client, fileId);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.split(",")[1];
      resolve({
        base64,
        mimeType: result.type
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(result.blob);
  });
}
async function downloadFileAsArrayBuffer(client, fileId) {
  const result = await downloadFile(client, fileId);
  return result.blob.arrayBuffer();
}
async function downloadFileAsText(client, fileId, encoding = "utf-8") {
  const result = await downloadFile(client, fileId);
  return result.blob.text();
}
async function streamDownload(client, fileId, onChunk, onProgress) {
  const fileInfo = await client.getFile(fileId);
  const response = await fetch(fileInfo.url);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }
  if (!response.body) {
    throw new Error("Response body is null");
  }
  const contentLength = response.headers.get("content-length");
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
      const elapsed = (Date.now() - startTime) / 1e3;
      const speed = loaded / elapsed;
      const remaining = (total - loaded) / speed;
      onProgress({
        loaded,
        total,
        percentage: loaded / total * 100,
        speed,
        timeRemaining: remaining
      });
    }
  }
}
function formatSpeed(bytesPerSecond) {
  if (bytesPerSecond < 1024) {
    return `${bytesPerSecond.toFixed(0)} B/s`;
  } else if (bytesPerSecond < 1024 * 1024) {
    return `${(bytesPerSecond / 1024).toFixed(2)} KB/s`;
  } else {
    return `${(bytesPerSecond / (1024 * 1024)).toFixed(2)} MB/s`;
  }
}
function formatTimeRemaining(seconds) {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  } else if (seconds < 3600) {
    return `${Math.round(seconds / 60)}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round(seconds % 3600 / 60);
    return `${hours}h ${minutes}m`;
  }
}

// src/validation.ts
async function validateFile(file, options = {}) {
  const errors = [];
  const warnings = [];
  if (options.maxSize && file.size > options.maxSize) {
    errors.push(
      `File size (${formatBytes2(file.size)}) exceeds maximum allowed size (${formatBytes2(options.maxSize)})`
    );
  }
  if (options.minSize && file.size < options.minSize) {
    errors.push(
      `File size (${formatBytes2(file.size)}) is below minimum required size (${formatBytes2(options.minSize)})`
    );
  }
  if (file.size === 0) {
    errors.push("File is empty (0 bytes)");
  }
  if (options.allowedTypes && options.allowedTypes.length > 0) {
    if (!options.allowedTypes.includes(file.type)) {
      errors.push(
        `File type "${file.type}" is not allowed. Allowed types: ${options.allowedTypes.join(", ")}`
      );
    }
  }
  const extension = getFileExtension(file.name);
  if (options.allowedExtensions && options.allowedExtensions.length > 0) {
    if (!options.allowedExtensions.includes(extension)) {
      errors.push(
        `File extension ".${extension}" is not allowed. Allowed extensions: ${options.allowedExtensions.map((e) => "." + e).join(", ")}`
      );
    }
  }
  if (options.disallowedExtensions && options.disallowedExtensions.includes(extension)) {
    errors.push(`File extension ".${extension}" is not allowed`);
  }
  if (file.type.startsWith("image/")) {
    if (options.requireDimensions || options.maxDimensions || options.minDimensions) {
      try {
        const dimensions = await getImageDimensions(file);
        if (options.maxDimensions) {
          if (dimensions.width > options.maxDimensions.width || dimensions.height > options.maxDimensions.height) {
            errors.push(
              `Image dimensions (${dimensions.width}x${dimensions.height}) exceed maximum allowed (${options.maxDimensions.width}x${options.maxDimensions.height})`
            );
          }
        }
        if (options.minDimensions) {
          if (dimensions.width < options.minDimensions.width || dimensions.height < options.minDimensions.height) {
            errors.push(
              `Image dimensions (${dimensions.width}x${dimensions.height}) are below minimum required (${options.minDimensions.width}x${options.minDimensions.height})`
            );
          }
        }
      } catch (error) {
        warnings.push("Could not validate image dimensions");
      }
    }
  }
  if (file.type.startsWith("video/") && options.maxDuration) {
    try {
      const duration = await getVideoDuration(file);
      if (duration > options.maxDuration) {
        errors.push(
          `Video duration (${duration.toFixed(1)}s) exceeds maximum allowed (${options.maxDuration}s)`
        );
      }
    } catch (error) {
      warnings.push("Could not validate video duration");
    }
  }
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
    warnings
  };
}
async function validateFiles(files, options = {}) {
  const results = /* @__PURE__ */ new Map();
  for (const file of files) {
    const result = await validateFile(file, options);
    results.set(file, result);
  }
  return results;
}
async function filterValidFiles(files, options = {}) {
  const valid = [];
  const invalid = [];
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
function getImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.width,
        height: img.height
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
function getVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load video"));
    };
    video.src = url;
  });
}
function getFileExtension(filename) {
  const parts = filename.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
}
function isImage(file) {
  return file.type.startsWith("image/");
}
function isVideo(file) {
  return file.type.startsWith("video/");
}
function isAudio(file) {
  return file.type.startsWith("audio/");
}
function isDocument(file) {
  const documentTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain"
  ];
  return documentTypes.includes(file.type);
}
function formatBytes2(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
}
var ValidationPresets = {
  images: {
    allowedTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    maxSize: 10 * 1024 * 1024
    // 10MB
  },
  videos: {
    allowedTypes: ["video/mp4", "video/webm", "video/quicktime"],
    maxSize: 100 * 1024 * 1024
    // 100MB
  },
  documents: {
    allowedTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ],
    maxSize: 25 * 1024 * 1024
    // 25MB
  },
  archives: {
    allowedTypes: [
      "application/zip",
      "application/x-rar-compressed",
      "application/x-7z-compressed"
    ],
    maxSize: 500 * 1024 * 1024
    // 500MB
  },
  avatars: {
    allowedTypes: ["image/jpeg", "image/png"],
    maxSize: 2 * 1024 * 1024,
    // 2MB
    maxDimensions: { width: 2e3, height: 2e3 },
    minDimensions: { width: 100, height: 100 }
  }
};
function getFileInfo(file) {
  return {
    name: file.name,
    size: formatBytes2(file.size),
    type: file.type || "unknown",
    extension: getFileExtension(file.name),
    lastModified: new Date(file.lastModified)
  };
}
function sanitizeFilename(filename) {
  let sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  sanitized = sanitized.replace(/_+/g, "_");
  sanitized = sanitized.replace(/^_+|_+$/g, "");
  if (sanitized.length > 255) {
    const extension = getFileExtension(sanitized);
    const nameWithoutExt = sanitized.slice(0, sanitized.lastIndexOf("."));
    sanitized = nameWithoutExt.slice(0, 255 - extension.length - 1) + "." + extension;
  }
  return sanitized || "file";
}
async function checkFileSignature(file) {
  const buffer = await file.slice(0, 4).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const signatures = {
    jpeg: { bytes: [255, 216, 255], type: "image/jpeg" },
    png: { bytes: [137, 80, 78, 71], type: "image/png" },
    gif: { bytes: [71, 73, 70], type: "image/gif" },
    pdf: { bytes: [37, 80, 68, 70], type: "application/pdf" },
    zip: { bytes: [80, 75, 3, 4], type: "application/zip" }
  };
  let detectedType = "unknown";
  for (const [name, sig] of Object.entries(signatures)) {
    if (bytes.slice(0, sig.bytes.length).every((b, i) => b === sig.bytes[i])) {
      detectedType = sig.type;
      break;
    }
  }
  return {
    matches: detectedType === file.type,
    detectedType,
    declaredType: file.type
  };
}

// src/image.ts
async function resizeImage(file, options = {}) {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    maintainAspectRatio = true,
    quality = 0.92,
    outputFormat = "jpeg"
  } = options;
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (maintainAspectRatio) {
        if (width > maxWidth) {
          height = maxWidth / width * height;
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = maxHeight / height * width;
          height = maxHeight;
        }
      } else {
        width = Math.min(width, maxWidth);
        height = Math.min(height, maxHeight);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Failed to create blob"));
          }
        },
        `image/${outputFormat}`,
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function cropImage(file, options) {
  const { x, y, width, height, outputFormat = "jpeg", quality = 0.92 } = options;
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, x, y, width, height, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Failed to create blob"));
          }
        },
        `image/${outputFormat}`,
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function compressImage(file, options = {}) {
  const { quality = 0.7, maxWidth, maxHeight, outputFormat = "jpeg" } = options;
  if (maxWidth || maxHeight) {
    return resizeImage(file, {
      maxWidth,
      maxHeight,
      quality,
      outputFormat
    });
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Failed to create blob"));
          }
        },
        `image/${outputFormat}`,
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function addWatermark(file, options = {}) {
  const {
    text,
    image,
    position = "bottom-right",
    opacity = 0.5,
    fontSize = 20,
    color = "white"
  } = options;
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = async () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      ctx.globalAlpha = opacity;
      if (text) {
        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = color;
        ctx.textBaseline = "bottom";
        const textWidth = ctx.measureText(text).width;
        const padding = 10;
        let x = 0, y = 0;
        switch (position) {
          case "top-left":
            x = padding;
            y = fontSize + padding;
            break;
          case "top-right":
            x = canvas.width - textWidth - padding;
            y = fontSize + padding;
            break;
          case "bottom-left":
            x = padding;
            y = canvas.height - padding;
            break;
          case "bottom-right":
            x = canvas.width - textWidth - padding;
            y = canvas.height - padding;
            break;
          case "center":
            x = (canvas.width - textWidth) / 2;
            y = canvas.height / 2;
            break;
        }
        ctx.fillText(text, x, y);
      } else if (image) {
        const watermarkImg = new Image();
        const watermarkUrl = URL.createObjectURL(image);
        watermarkImg.onload = () => {
          URL.revokeObjectURL(watermarkUrl);
          const padding = 10;
          const wmWidth = Math.min(watermarkImg.width, canvas.width / 4);
          const wmHeight = wmWidth / watermarkImg.width * watermarkImg.height;
          let x = 0, y = 0;
          switch (position) {
            case "top-left":
              x = padding;
              y = padding;
              break;
            case "top-right":
              x = canvas.width - wmWidth - padding;
              y = padding;
              break;
            case "bottom-left":
              x = padding;
              y = canvas.height - wmHeight - padding;
              break;
            case "bottom-right":
              x = canvas.width - wmWidth - padding;
              y = canvas.height - wmHeight - padding;
              break;
            case "center":
              x = (canvas.width - wmWidth) / 2;
              y = (canvas.height - wmHeight) / 2;
              break;
          }
          ctx.drawImage(watermarkImg, x, y, wmWidth, wmHeight);
          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Failed to create blob"));
          }, "image/jpeg", 0.92);
        };
        watermarkImg.src = watermarkUrl;
        return;
      }
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to create blob"));
      }, "image/jpeg", 0.92);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function rotateImage(file, degrees) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const radians = degrees * Math.PI / 180;
      const sin = Math.abs(Math.sin(radians));
      const cos = Math.abs(Math.cos(radians));
      canvas.width = img.height * sin + img.width * cos;
      canvas.height = img.height * cos + img.width * sin;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(radians);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to create blob"));
      }, "image/jpeg", 0.92);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function convertImageFormat(file, format, quality = 0.92) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Failed to create blob"));
        },
        `image/${format}`,
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function getImageInfo(file) {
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
        type: file.type
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function generateThumbnail(file, size = 200) {
  return resizeImage(file, {
    maxWidth: size,
    maxHeight: size,
    maintainAspectRatio: true,
    quality: 0.8
  });
}
function canvasToBlob(canvas, format = "jpeg", quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to create blob"));
      },
      `image/${format}`,
      quality
    );
  });
}
async function applyGrayscale(file) {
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
async function applySepia(file) {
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
async function adjustBrightness(file, amount) {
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
async function applyFilter(file, filter) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      filter(ctx, canvas);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to create blob"));
      }, "image/jpeg", 0.92);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}
async function batchProcessImages(files, processor, onProgress) {
  const results = [];
  for (let i = 0; i < files.length; i++) {
    const result = await processor(files[i]);
    results.push(result);
    if (onProgress) {
      onProgress(i + 1, files.length);
    }
  }
  return results;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ValidationPresets,
  ZiplineClient,
  addWatermark,
  adjustBrightness,
  applyFilter,
  applyGrayscale,
  applySepia,
  batchProcessImages,
  batchUpload,
  bulkDelete,
  bulkDownload,
  bulkMoveToFolder,
  bulkSetExpiration,
  bulkUpdate,
  bulkUpload,
  canvasToBlob,
  checkFileSignature,
  compressImage,
  convertImageFormat,
  createDeletionDate,
  createZiplineClient,
  cropImage,
  downloadFile,
  downloadFileAsArrayBuffer,
  downloadFileAsBase64,
  downloadFileAsText,
  downloadFileFromUrl,
  downloadFileNode,
  downloadMultipleAsZip,
  filterResults,
  filterValidFiles,
  formatBytes,
  formatSpeed,
  formatTimeRemaining,
  generateThumbnail,
  getBulkStats,
  getFileExtension,
  getFileInfo,
  getImageDimensions,
  getImageInfo,
  getVideoDuration,
  groupResults,
  isAudio,
  isDocument,
  isImage,
  isVideo,
  parseRelativeTime,
  resizeImage,
  rotateImage,
  sanitizeFilename,
  streamDownload,
  triggerBrowserDownload,
  uploadLargeFile,
  validateFile,
  validateFiles
});
