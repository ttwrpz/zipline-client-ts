/**
 * Download and Validation Examples
 * Demonstrates file downloads and validation utilities
 */

import {
  createZiplineClient,
  downloadFile,
  downloadFileNode,
  validateFile,
  validateFiles,
  ValidationPresets,
  resizeImage,
  compressImage,
} from '@ttwrpz/zipline-client';

const client = createZiplineClient({
  baseUrl: process.env.ZIPLINE_URL!,
  token: process.env.ZIPLINE_TOKEN!,
});

// ==================== Download Examples ====================

// Example 1: Download with Progress
async function downloadWithProgress() {
  const fileId = 'your-file-id';

  const result = await downloadFile(
    client,
    fileId,
    {
      onProgress: (progress) => {
        console.log(`Download: ${progress.percentage.toFixed(1)}%`);
        console.log(`Speed: ${(progress.speed / 1024 / 1024).toFixed(2)} MB/s`);
        console.log(`Time remaining: ${progress.timeRemaining.toFixed(0)}s`);
      },
      autoDownload: true, // Automatically trigger browser download
    }
  );

  console.log('Download complete!');
  console.log('File:', result.filename);
  console.log('Size:', result.size);
}

// Example 2: Download and Display Image
async function downloadAndDisplayImage() {
  const fileId = 'image-file-id';

  const result = await downloadFile(client, fileId);

  // Create object URL and display
  const url = URL.createObjectURL(result.blob);
  const img = document.createElement('img');
  img.src = url;
  document.body.appendChild(img);

  // Clean up when done
  img.onload = () => URL.revokeObjectURL(url);
}

// Example 3: Download as Base64
async function downloadAsBase64() {
  const { downloadFileAsBase64 } = await import('@ttwrpz/zipline-client');
  
  const fileId = 'your-file-id';
  const { base64, mimeType } = await downloadFileAsBase64(client, fileId);

  console.log('Base64:', base64);
  console.log('MIME Type:', mimeType);

  // Use in img src
  const img = document.createElement('img');
  img.src = `data:${mimeType};base64,${base64}`;
  document.body.appendChild(img);
}

// Example 4: Download to File (Node.js)
async function downloadToFileNode() {
  const fileId = 'your-file-id';
  const outputPath = './downloads/myfile.png';

  await downloadFileNode(
    client,
    fileId,
    outputPath,
    (progress) => {
      console.log(`Downloaded: ${progress.percentage.toFixed(1)}%`);
    }
  );

  console.log('File saved to:', outputPath);
}

// Example 5: Download Multiple Files as ZIP
async function downloadAsZip() {
  const { downloadMultipleAsZip, triggerBrowserDownload } = await import('@ttwrpz/zipline-client');
  
  const fileIds = ['file-1', 'file-2', 'file-3'];

  const zipBlob = await downloadMultipleAsZip(
    client,
    fileIds,
    'my-files.zip',
    (progress) => {
      console.log(`Preparing zip: ${progress.current}/${progress.total}`);
    }
  );

  // Trigger download
  triggerBrowserDownload(zipBlob, 'my-files.zip');
}

// Example 6: Stream Download (for large files)
async function streamDownloadExample() {
  const { streamDownload } = await import('@ttwrpz/zipline-client');
  const fs = await import('fs');
  
  const fileId = 'large-file-id';
  const writeStream = fs.createWriteStream('./large-file.bin');

  await streamDownload(
    client,
    fileId,
    async (chunk) => {
      writeStream.write(chunk);
    },
    (progress) => {
      console.log(`Downloaded: ${progress.percentage.toFixed(1)}%`);
    }
  );

  writeStream.end();
  console.log('Large file downloaded!');
}

// ==================== Validation Examples ====================

// Example 7: Validate Before Upload
async function validateBeforeUpload() {
  const fileInput = document.querySelector<HTMLInputElement>('#file');
  const file = fileInput?.files?.[0];
  if (!file) return;

  const result = await validateFile(file, {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif'],
    maxDimensions: { width: 4000, height: 4000 },
  });

  if (!result.valid) {
    console.error('Validation failed:');
    result.errors.forEach(error => console.error('- ' + error));
    return;
  }

  if (result.warnings.length > 0) {
    console.warn('Warnings:');
    result.warnings.forEach(warning => console.warn('- ' + warning));
  }

  // Upload the file
  const response = await client.uploadFiles([file]);
  console.log('Uploaded:', response.files[0].url);
}

// Example 8: Use Validation Presets
async function useValidationPresets() {
  const fileInput = document.querySelector<HTMLInputElement>('#avatar');
  const file = fileInput?.files?.[0];
  if (!file) return;

  // Use avatar preset
  const result = await validateFile(file, ValidationPresets.avatars);

  if (!result.valid) {
    alert('Invalid avatar: ' + result.errors.join(', '));
    return;
  }

  console.log('Valid avatar!');
}

// Example 9: Validate Multiple Files
async function validateMultipleFiles() {
  const fileInput = document.querySelector<HTMLInputElement>('#files');
  const files = Array.from(fileInput?.files || []);

  const results = await validateFiles(files, {
    maxSize: 5 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png'],
  });

  // Show results
  for (const [file, result] of results) {
    if (result.valid) {
      console.log(`✓ ${file.name} is valid`);
    } else {
      console.log(`✗ ${file.name} is invalid:`);
      result.errors.forEach(error => console.log(`  - ${error}`));
    }
  }
}

// Example 10: Filter Valid Files
async function filterAndUploadValid() {
  const { filterValidFiles } = await import('@ttwrpz/zipline-client');
  
  const fileInput = document.querySelector<HTMLInputElement>('#files');
  const files = Array.from(fileInput?.files || []);

  const { valid, invalid } = await filterValidFiles(files, {
    maxSize: 10 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif'],
  });

  if (invalid.length > 0) {
    console.log(`Skipping ${invalid.length} invalid files:`);
    invalid.forEach(({ file, result }) => {
      console.log(`- ${file.name}: ${result.errors.join(', ')}`);
    });
  }

  if (valid.length > 0) {
    // Upload only valid files
    const response = await client.uploadFiles(valid);
    console.log(`Uploaded ${response.files.length} files`);
  }
}

// Example 11: Custom Validation Rules
async function customValidation() {
  const file = document.querySelector<HTMLInputElement>('#file')?.files?.[0];
  if (!file) return;

  const result = await validateFile(file, {
    maxSize: 5 * 1024 * 1024,
    customRules: [
      {
        name: 'filename-length',
        validate: (f) => f.name.length <= 50,
        message: 'Filename must be 50 characters or less',
      },
      {
        name: 'no-spaces',
        validate: (f) => !f.name.includes(' '),
        message: 'Filename cannot contain spaces',
      },
      {
        name: 'aspect-ratio',
        validate: async (f) => {
          const { getImageDimensions } = await import('@ttwrpz/zipline-client');
          const dims = await getImageDimensions(f);
          const ratio = dims.width / dims.height;
          return ratio >= 0.5 && ratio <= 2;
        },
        message: 'Image aspect ratio must be between 1:2 and 2:1',
      },
    ],
  });

  if (!result.valid) {
    console.error('Validation failed:', result.errors);
  }
}

// Example 12: Validate and Process
async function validateAndProcess() {
  const file = document.querySelector<HTMLInputElement>('#file')?.files?.[0];
  if (!file) return;

  // First validate
  const validation = await validateFile(file, ValidationPresets.images);

  if (!validation.valid) {
    alert('Invalid image: ' + validation.errors.join(', '));
    return;
  }

  // Then resize if needed
  const { getImageInfo } = await import('@ttwrpz/zipline-client');
  const info = await getImageInfo(file);

  let processedFile: Blob = file;

  if (info.width > 1920 || info.height > 1080) {
    console.log('Resizing image...');
    processedFile = await resizeImage(file, {
      maxWidth: 1920,
      maxHeight: 1080,
    });
  }

  // Then compress
  if (processedFile.size > 1 * 1024 * 1024) {
    console.log('Compressing image...');
    processedFile = await compressImage(file, {
      quality: 0.8,
    });
  }

  // Upload processed file
  const response = await client.uploadFiles([processedFile]);
  console.log('Uploaded:', response.files[0].url);
}

// Example 13: Check File Signature
async function checkSignature() {
  const { checkFileSignature } = await import('@ttwrpz/zipline-client');
  
  const file = document.querySelector<HTMLInputElement>('#file')?.files?.[0];
  if (!file) return;

  const signature = await checkFileSignature(file);

  if (!signature.matches) {
    console.warn('Warning: File extension does not match content!');
    console.log('Declared type:', signature.declaredType);
    console.log('Detected type:', signature.detectedType);
  } else {
    console.log('File signature is valid');
  }
}

// Example 14: Sanitize Filenames
async function sanitizeAndUpload() {
  const { sanitizeFilename } = await import('@ttwrpz/zipline-client');
  
  const file = document.querySelector<HTMLInputElement>('#file')?.files?.[0];
  if (!file) return;

  const sanitized = sanitizeFilename(file.name);
  console.log('Original:', file.name);
  console.log('Sanitized:', sanitized);

  // Upload with sanitized filename
  const response = await client.uploadFiles([file], {
    filename: sanitized,
  });

  console.log('Uploaded:', response.files[0].url);
}

// Export examples
export {
  downloadWithProgress,
  downloadAndDisplayImage,
  downloadAsBase64,
  downloadToFileNode,
  downloadAsZip,
  streamDownloadExample,
  validateBeforeUpload,
  useValidationPresets,
  validateMultipleFiles,
  filterAndUploadValid,
  customValidation,
  validateAndProcess,
  checkSignature,
  sanitizeAndUpload,
};
