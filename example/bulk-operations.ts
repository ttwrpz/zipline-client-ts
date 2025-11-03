/**
 * Bulk Operations Examples
 * Demonstrates advanced batch processing with Zipline
 */

import { createZiplineClient, bulkUpload, bulkDelete, bulkUpdate, getBulkStats } from '@ttwrpz/zipline-client';

const client = createZiplineClient({
  baseUrl: process.env.ZIPLINE_URL!,
  token: process.env.ZIPLINE_TOKEN!,
});

// ==================== Example 1: Bulk Upload with Progress ====================

async function bulkUploadExample() {
  const fileInput = document.querySelector<HTMLInputElement>('#files');
  if (!fileInput?.files) return;

  const files = Array.from(fileInput.files);

  console.log(`Starting bulk upload of ${files.length} files...`);

  const results = await bulkUpload(
    client,
    files,
    {
      concurrency: 3, // Upload 3 files at a time
      retries: 2, // Retry failed uploads twice
      retryDelay: 1000, // Wait 1 second between retries
      continueOnError: true, // Don't stop on errors
      // Upload options
      format: 'random',
      deletesAt: '7d',
    },
    (progress) => {
      console.log(`Progress: ${progress.percentage.toFixed(1)}%`);
      console.log(`Completed: ${progress.completed}/${progress.total}`);
      console.log(`Succeeded: ${progress.succeeded}, Failed: ${progress.failed}`);
    }
  );

  // Get statistics
  const stats = getBulkStats(results);
  console.log('\n=== Upload Results ===');
  console.log(`Total: ${stats.total}`);
  console.log(`Succeeded: ${stats.succeeded}`);
  console.log(`Failed: ${stats.failed}`);
  console.log(`Success Rate: ${stats.successRate.toFixed(1)}%`);

  // Show successful uploads
  results
    .filter(r => r.success)
    .forEach(r => {
      console.log(`✓ ${r.file.name}: ${r.result!.files[0].url}`);
    });

  // Show failed uploads
  results
    .filter(r => !r.success)
    .forEach(r => {
      console.log(`✗ ${r.file.name}: ${r.error?.message}`);
    });
}

// ==================== Example 2: Bulk Delete ====================

async function bulkDeleteExample() {
  const fileIds = [
    'file-id-1',
    'file-id-2',
    'file-id-3',
    // ... more IDs
  ];

  console.log(`Deleting ${fileIds.length} files...`);

  const results = await bulkDelete(
    client,
    fileIds,
    {
      concurrency: 5,
      continueOnError: true,
    },
    (progress) => {
      console.log(`Deleted ${progress.completed}/${progress.total} files`);
    }
  );

  const stats = getBulkStats(results);
  console.log(`\nDeleted ${stats.succeeded} files, ${stats.failed} failed`);
}

// ==================== Example 3: Bulk Update ====================

async function bulkUpdateExample() {
  // Update expiration for multiple files
  const updates = [
    { fileId: 'file-1', data: { deletesAt: '30d' } },
    { fileId: 'file-2', data: { deletesAt: '30d' } },
    { fileId: 'file-3', data: { maxViews: 100 } },
  ];

  const results = await bulkUpdate(
    client,
    updates,
    { concurrency: 5 },
    (progress) => {
      console.log(`Updated ${progress.completed}/${progress.total} files`);
    }
  );

  console.log('Update complete!');
}

// ==================== Example 4: Move Files to Folder ====================

async function moveFilesToFolder() {
  const fileIds = ['file-1', 'file-2', 'file-3'];
  const folderId = 'my-folder-id';

  const results = await bulkUpdate(
    client,
    fileIds.map(id => ({
      fileId: id,
      data: { folderId },
    })),
    { concurrency: 5 }
  );

  console.log(`Moved ${getBulkStats(results).succeeded} files to folder`);
}

// ==================== Example 5: Parallel Upload with Different Settings ====================

async function advancedBulkUpload() {
  const images = Array.from(document.querySelectorAll<HTMLInputElement>('#images')[0].files || []);
  const videos = Array.from(document.querySelectorAll<HTMLInputElement>('#videos')[0].files || []);

  // Upload images with compression
  const imageResults = await bulkUpload(
    client,
    images,
    {
      concurrency: 5,
      imageCompressionPercent: 80,
      format: 'random',
    },
    (progress) => {
      console.log(`Images: ${progress.percentage.toFixed(1)}%`);
    }
  );

  // Upload videos without compression
  const videoResults = await bulkUpload(
    client,
    videos,
    {
      concurrency: 2, // Slower for videos
      format: 'date',
    },
    (progress) => {
      console.log(`Videos: ${progress.percentage.toFixed(1)}%`);
    }
  );

  console.log('All uploads complete!');
  console.log(`Images: ${getBulkStats(imageResults).succeeded}/${images.length}`);
  console.log(`Videos: ${getBulkStats(videoResults).succeeded}/${videos.length}`);
}

// ==================== Example 6: Retry Failed Uploads ====================

async function retryFailedUploads() {
  // First upload attempt
  const files = Array.from(document.querySelector<HTMLInputElement>('#files')!.files || []);
  
  const results = await bulkUpload(client, files, {
    concurrency: 3,
    retries: 2,
    continueOnError: true,
  });

  // Get failed uploads
  const failed = results.filter(r => !r.success);

  if (failed.length > 0) {
    console.log(`\nRetrying ${failed.length} failed uploads...`);

    // Retry only failed uploads
    const retryResults = await bulkUpload(
      client,
      failed.map(f => f.file),
      {
        concurrency: 1, // One at a time for retries
        retries: 3,
      }
    );

    const retryStats = getBulkStats(retryResults);
    console.log(`Retry complete: ${retryStats.succeeded} succeeded`);
  }
}

// ==================== Example 7: Upload with Validation ====================

async function uploadWithValidation() {
  const files = Array.from(document.querySelector<HTMLInputElement>('#files')!.files || []);

  // Filter out files that are too large
  const validFiles = files.filter(f => f.size <= 10 * 1024 * 1024);
  const invalidFiles = files.filter(f => f.size > 10 * 1024 * 1024);

  if (invalidFiles.length > 0) {
    console.log(`Skipping ${invalidFiles.length} files (too large)`);
  }

  // Upload valid files
  const results = await bulkUpload(client, validFiles, {
    concurrency: 5,
  });

  console.log(`Uploaded ${getBulkStats(results).succeeded} files`);
}

// ==================== Example 8: Upload to Different Folders ====================

async function uploadToMultipleFolders() {
  const imageFiles = Array.from(document.querySelector<HTMLInputElement>('#images')!.files || []);
  const docFiles = Array.from(document.querySelector<HTMLInputElement>('#docs')!.files || []);

  // Create folders
  const imageFolder = await client.createFolder('Images');
  const docFolder = await client.createFolder('Documents');

  // Upload to respective folders
  const [imageResults, docResults] = await Promise.all([
    bulkUpload(client, imageFiles, {
      folderId: imageFolder.id,
      concurrency: 5,
    }),
    bulkUpload(client, docFiles, {
      folderId: docFolder.id,
      concurrency: 5,
    }),
  ]);

  console.log('Uploads complete!');
  console.log(`Images: ${getBulkStats(imageResults).succeeded}`);
  console.log(`Documents: ${getBulkStats(docResults).succeeded}`);
}

// ==================== Example 9: Real-time Progress Display ====================

async function uploadWithProgressBar() {
  const files = Array.from(document.querySelector<HTMLInputElement>('#files')!.files || []);
  const progressBar = document.querySelector<HTMLProgressElement>('#progress')!;
  const statusText = document.querySelector<HTMLSpanElement>('#status')!;

  const results = await bulkUpload(
    client,
    files,
    { concurrency: 3 },
    (progress) => {
      progressBar.value = progress.percentage;
      statusText.textContent = `${progress.completed}/${progress.total} files (${progress.succeeded} succeeded, ${progress.failed} failed)`;
    }
  );

  const stats = getBulkStats(results);
  statusText.textContent = `Complete! ${stats.succeeded}/${stats.total} succeeded`;
}

// ==================== Example 10: Export Results ====================

async function exportUploadResults() {
  const files = Array.from(document.querySelector<HTMLInputElement>('#files')!.files || []);
  
  const results = await bulkUpload(client, files, { concurrency: 5 });

  // Create CSV of results
  const csv = [
    'Filename,Status,URL,Error',
    ...results.map(r => 
      `"${r.file.name}",${r.success ? 'Success' : 'Failed'},${r.success ? r.result!.files[0].url : ''},"${r.error?.message || ''}"`
    ),
  ].join('\n');

  // Download CSV
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'upload-results.csv';
  link.click();
  URL.revokeObjectURL(url);
}

// Export examples
export {
  bulkUploadExample,
  bulkDeleteExample,
  bulkUpdateExample,
  moveFilesToFolder,
  advancedBulkUpload,
  retryFailedUploads,
  uploadWithValidation,
  uploadToMultipleFolders,
  uploadWithProgressBar,
  exportUploadResults,
};
