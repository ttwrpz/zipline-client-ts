/**
 * Basic Upload Example (Node.js)
 * 
 * This example shows how to upload a file in Node.js
 */

import { createZiplineClient } from '@ttwrpz/zipline-client';
import fs from 'fs';
import { Blob } from 'buffer';
import path from 'path';

// Initialize the client
const client = createZiplineClient({
  baseUrl: process.env.ZIPLINE_URL || 'https://your-zipline.com',
  token: process.env.ZIPLINE_TOKEN || 'your-token-here',
});

async function main() {
  try {
    // 1. Check if API is healthy
    console.log('Checking API health...');
    const health = await client.healthCheck();
    console.log('✓ API is healthy:', health.ok);

    // 2. Get version
    const version = await client.getVersion();
    console.log('✓ Zipline version:', version.version);

    // 3. Get user stats
    const stats = await client.getUserStats();
    console.log('\nUser Information:');
    console.log('- Username:', stats.user.username);
    console.log('- Total files:', stats.count);
    console.log('- Total size:', formatBytes(stats.size));

    // 4. Upload a file
    const filePath = path.join(__dirname, 'test-file.txt');
    
    // Create a test file if it doesn't exist
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, 'Hello from Zipline TypeScript Client!');
      console.log('\n✓ Created test file:', filePath);
    }

    console.log('\nUploading file...');
    const fileBuffer = fs.readFileSync(filePath);
    const blob = new Blob([fileBuffer], { type: 'text/plain' });

    const response = await client.uploadFiles([blob], {
      filename: 'test-upload.txt',
      format: 'name',
      deletesAt: '1d', // Delete after 1 day
    });

    console.log('✓ File uploaded successfully!');
    console.log('- URL:', response.files[0].url);
    console.log('- File ID:', response.files[0].id);
    console.log('- Type:', response.files[0].type);

    // 5. Get updated stats
    const newStats = await client.getUserStats();
    console.log('\nUpdated Statistics:');
    console.log('- Total files:', newStats.count);
    console.log('- Total size:', formatBytes(newStats.size));

  } catch (error: any) {
    console.error('\n❌ Error:', error.message || error);
    if (error.statusCode) {
      console.error('Status code:', error.statusCode);
    }
    process.exit(1);
  }
}

// Helper function to format bytes
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Run the example
main();
