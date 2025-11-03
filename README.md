# Zipline TypeScript Client

A fully-typed TypeScript/JavaScript client for the [Zipline](https://zipline.diced.sh) file upload API.

[![npm version](https://img.shields.io/npm/v/@ttwrpz/zipline-client.svg)](https://www.npmjs.com/package/@ttwrpz/zipline-client)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Features

- **Fully Typed** - Complete TypeScript support with detailed type definitions
- **File Upload** - Upload single or multiple files with extensive options
- **Chunked Upload** - Support for large file uploads with progress tracking
- **Folder Management** - Create, update, and delete folders
- **File Management** - List, update, and delete files
- **Statistics** - Get user and system statistics
- **Flexible Configuration** - Customizable upload options and headers
- **Error Handling** - Comprehensive error handling with typed errors
- **Universal** - Works in Node.js and Browser environments
- **Bulk Operations** - Upload, delete, and update multiple files with retry logic
- **File Downloads** - Download files with progress tracking
- **Validation** - Comprehensive file validation before upload
- **Image Processing** - Client-side image manipulation (resize, crop, compress, filters)

## Installation

```bash
npm install @ttwrpz/zipline-client
```

Or with other package managers:

```bash
# Yarn
yarn add @ttwrpz/zipline-client

# pnpm
pnpm add @ttwrpz/zipline-client
```

## Quick Start

```typescript
import { createZiplineClient } from '@ttwrpz/zipline-client';

// Initialize the client
const client = createZiplineClient({
  baseUrl: 'https://your-zipline-instance.com',
  token: 'your-auth-token-here',
});

// Upload a file
const response = await client.uploadFiles([file]);
console.log('File URL:', response.files[0].url);
```

## Basic Usage

### Upload a Single File

```typescript
import { createZiplineClient } from '@ttwrpz/zipline-client';

const client = createZiplineClient({
  baseUrl: 'https://your-zipline.com',
  token: 'your-token',
});

// Simple upload
const response = await client.uploadFiles([file]);
console.log(response.files[0].url);

// Upload with options
const response = await client.uploadFiles([file], {
  deletesAt: '7d',
  format: 'random',
  imageCompressionPercent: 80,
});
```

### Upload Multiple Files

```typescript
const files = [file1, file2, file3];
const response = await client.uploadFiles(files);

response.files.forEach(file => {
  console.log(file.url);
});
```

### Large File Upload with Progress

```typescript
import { uploadLargeFile } from '@ttwrpz/zipline-client';

const file = await uploadLargeFile(
  client,
  largeFile,
  5 * 1024 * 1024, // 5MB chunks
  (progress, chunksUploaded, totalChunks) => {
    console.log(`Progress: ${progress.toFixed(1)}%`);
  }
);

console.log('Uploaded:', file.url);
```

### Batch Upload

```typescript
import { batchUpload } from '@ttwrpz/zipline-client';

const results = await batchUpload(
  client,
  files,
  { format: 'random' },
  (file, result) => {
    if (result instanceof Error) {
      console.error(`Failed: ${file.name}`);
    } else {
      console.log(`Success: ${result.files[0].url}`);
    }
  }
);
```

## Bulk Operations

Upload, delete, or update multiple files with progress tracking and retry logic.

### Bulk Upload

```typescript
import { bulkUpload, getBulkStats } from '@ttwrpz/zipline-client';

const results = await bulkUpload(
  client,
  files,
  {
    concurrency: 3,        // Upload 3 files at once
    retries: 2,            // Retry failed uploads
    retryDelay: 1000,      // Wait 1s between retries
    continueOnError: true, // Don't stop on errors
    format: 'random',
  },
  (progress) => {
    console.log(`${progress.completed}/${progress.total} files`);
  }
);

// Get statistics
const stats = getBulkStats(results);
console.log(`Success rate: ${stats.successRate}%`);
```

### Bulk Delete

```typescript
import { bulkDelete } from '@ttwrpz/zipline-client';

const results = await bulkDelete(
  client,
  ['file-id-1', 'file-id-2', 'file-id-3'],
  { concurrency: 5 },
  (progress) => console.log(`${progress.completed}/${progress.total}`)
);
```

### Bulk Update

```typescript
import { bulkUpdate } from '@ttwrpz/zipline-client';

const results = await bulkUpdate(
  client,
  [
    { fileId: 'file-1', data: { deletesAt: '30d' } },
    { fileId: 'file-2', data: { maxViews: 100 } },
  ],
  { concurrency: 5 }
);
```

## File Downloads

Download files with progress tracking and various output formats.

### Download with Progress

```typescript
import { downloadFile } from '@ttwrpz/zipline-client';

const result = await downloadFile(
  client,
  'file-id',
  {
    onProgress: (progress) => {
      console.log(`${progress.percentage}% at ${progress.speed} bytes/s`);
    },
    autoDownload: true, // Trigger browser download
  }
);
```

### Download as Base64

```typescript
import { downloadFileAsBase64 } from '@ttwrpz/zipline-client';

const { base64, mimeType } = await downloadFileAsBase64(client, 'file-id');
```

### Download Multiple as ZIP

```typescript
import { downloadMultipleAsZip } from '@ttwrpz/zipline-client';

const zipBlob = await downloadMultipleAsZip(
  client,
  ['file-1', 'file-2', 'file-3'],
  'files.zip',
  (progress) => console.log(`${progress.current}/${progress.total}`)
);
```

## File Validation

Validate files before upload with comprehensive rules.

### Basic Validation

```typescript
import { validateFile } from '@ttwrpz/zipline-client';

const result = await validateFile(file, {
  maxSize: 10 * 1024 * 1024,  // 10MB
  allowedTypes: ['image/jpeg', 'image/png'],
  maxDimensions: { width: 4000, height: 4000 },
});

if (!result.valid) {
  console.error('Validation failed:', result.errors);
}
```

### Use Validation Presets

```typescript
import { validateFile, ValidationPresets } from '@ttwrpz/zipline-client';

// Built-in presets: images, videos, documents, archives, avatars
const result = await validateFile(file, ValidationPresets.avatars);
```

### Filter Valid Files

```typescript
import { filterValidFiles } from '@ttwrpz/zipline-client';

const { valid, invalid } = await filterValidFiles(files, {
  maxSize: 5 * 1024 * 1024,
  allowedTypes: ['image/jpeg', 'image/png'],
});

// Upload only valid files
await client.uploadFiles(valid);
```

## Image Processing

Client-side image manipulation before upload.

### Resize Image

```typescript
import { resizeImage } from '@ttwrpz/zipline-client';

const resized = await resizeImage(file, {
  maxWidth: 1920,
  maxHeight: 1080,
  maintainAspectRatio: true,
  quality: 0.9,
  outputFormat: 'jpeg',
});

await client.uploadFiles([resized]);
```

### Compress Image

```typescript
import { compressImage } from '@ttwrpz/zipline-client';

const compressed = await compressImage(file, {
  quality: 0.7,
  maxWidth: 2000,
  outputFormat: 'webp',
});
```

### Add Watermark

```typescript
import { addWatermark } from '@ttwrpz/zipline-client';

const watermarked = await addWatermark(file, {
  text: '© 2025 My Company',
  position: 'bottom-right',
  opacity: 0.7,
  fontSize: 24,
  color: 'white',
});
```

### Generate Thumbnail

```typescript
import { generateThumbnail } from '@ttwrpz/zipline-client';

const thumbnail = await generateThumbnail(file, 200);
```

### Apply Filters

```typescript
import { applyGrayscale, applySepia, adjustBrightness } from '@ttwrpz/zipline-client';

const grayscale = await applyGrayscale(file);
const sepia = await applySepia(file);
const brighter = await adjustBrightness(file, 30);
```

### Rotate and Crop

```typescript
import { rotateImage, cropImage } from '@ttwrpz/zipline-client';

const rotated = await rotateImage(file, 90);
const cropped = await cropImage(file, {
  x: 100,
  y: 100,
  width: 500,
  height: 500,
});
```

## Upload Options

```typescript
interface UploadOptions {
  deletesAt?: string;                 // "1d", "2h" or "date=2025-12-31"
  imageCompressionPercent?: number;   // 0-100
  domain?: string;                    // Custom domain
  folderId?: string;                  // Folder ID
  format?: string;                    // "random", "date", "uuid", etc.
  filename?: string;                  // Custom filename
  password?: string;                  // Password protect
  maxViews?: number;                  // Max views before deletion
  removeGps?: boolean;                // Remove GPS data
  noJson?: boolean;                   // Return plain text URL
  embedTitle?: string;                // Embed title
  embedDescription?: string;          // Embed description
  embedColor?: string;                // Embed color (hex)
  embedSiteName?: string;             // Embed site name
}
```

## API Reference

### File Management

```typescript
// Get file info
const file = await client.getFile('file-id');

// List files
const { files, count } = await client.listFiles(undefined, 1, 50);

// Update file
await client.updateFile('file-id', {
  name: 'new-name.png',
  maxViews: 100,
});

// Delete file
await client.deleteFile('file-id');

// Get recent files
const recent = await client.getRecentFiles(20);
```

### Folder Management

```typescript
// Create folder
const folder = await client.createFolder('My Folder', true);

// List folders
const folders = await client.listFolders();

// Update folder
await client.updateFolder('folder-id', {
  name: 'New Name',
  public: false,
});

// Delete folder
await client.deleteFolder('folder-id');
```

### User Operations

```typescript
// Get user stats
const stats = await client.getUserStats();

// Get auth token
const token = await client.getUserToken();

// Regenerate token
const newToken = await client.getUserToken(true);

// Get incomplete uploads
const incomplete = await client.getIncompleteFiles();
```

### System Information

```typescript
// Health check
const { ok } = await client.healthCheck();

// Get version
const { version } = await client.getVersion();

// Get public stats
const stats = await client.getPublicStats();
```

## Helper Functions

### Format Bytes

```typescript
import { formatBytes } from '@ttwrpz/zipline-client';

console.log(formatBytes(1024));      // "1 KB"
console.log(formatBytes(1048576));   // "1 MB"
```

### Create Deletion Date

```typescript
import { createDeletionDate } from '@ttwrpz/zipline-client';

// Specific date
const deleteDate = createDeletionDate(new Date('2025-12-31'));

// Use in upload
await client.uploadFiles([file], {
  deletesAt: deleteDate,
});
```

## Examples

### React Component

```tsx
import { useState } from 'react';
import { createZiplineClient, uploadLargeFile } from '@ttwrpz/zipline-client';

const client = createZiplineClient({
  baseUrl: process.env.ZIPLINE_URL!,
  token: process.env.ZIPLINE_TOKEN!,
});

function FileUploader() {
  const [progress, setProgress] = useState(0);

  const handleUpload = async (file: File) => {
    const result = await uploadLargeFile(
      client,
      file,
      5 * 1024 * 1024,
      (progress) => setProgress(progress)
    );
    alert(`Uploaded: ${result.url}`);
  };

  return (
    <div>
      <input
        type="file"
        onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
      />
      {progress > 0 && <div>Progress: {progress.toFixed(1)}%</div>}
    </div>
  );
}
```

### Node.js Script

```typescript
import { createZiplineClient } from '@ttwrpz/zipline-client';
import fs from 'fs';
import { Blob } from 'buffer';

const client = createZiplineClient({
  baseUrl: process.env.ZIPLINE_URL!,
  token: process.env.ZIPLINE_TOKEN!,
});

async function uploadFile(filePath: string) {
  const buffer = fs.readFileSync(filePath);
  const blob = new Blob([buffer]);

  const response = await client.uploadFiles([blob], {
    filename: 'my-file.png',
  });

  console.log('Uploaded:', response.files[0].url);
}

uploadFile('./image.png');
```

## Error Handling

```typescript
import type { ZiplineError } from '@ttwrpz/zipline-client';

try {
  await client.uploadFiles([file]);
} catch (error) {
  const ziplineError = error as ZiplineError;
  
  switch (ziplineError.statusCode) {
    case 400:
      console.error('Bad request');
      break;
    case 401:
      console.error('Unauthorized');
      break;
    case 413:
      console.error('File too large');
      break;
    default:
      console.error('Error:', ziplineError.error);
  }
}
```

## TypeScript Types

All types are fully exported:

```typescript
import type {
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
} from '@ttwrpz/zipline-client';
```

## Development

### Setup

```bash
# Clone the repository
git clone https://github.com/ttwrpz/zipline-client-ts.git
cd zipline-client-ts

# Install dependencies
npm install

# Build the package
npm run build

# Watch mode
npm run dev
```

### Project Structure

```
src/
├── index.ts      # Main entry point
├── client.ts     # ZiplineClient class
├── types.ts      # TypeScript type definitions
├── utils.ts      # Utility functions
└── helpers.ts    # Helper functions
```

## License

MIT © Theerawat Pattthawee

## Links

- [Zipline GitHub](https://github.com/diced/zipline)
- [Zipline Documentation](https://zipline.diced.sh/docs)
- [Zipline API Reference](https://zipline.diced.sh/docs/api)
