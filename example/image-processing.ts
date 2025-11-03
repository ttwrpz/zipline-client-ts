/**
 * Image Processing Examples
 * Demonstrates client-side image manipulation before upload
 */

import {
  createZiplineClient,
  resizeImage,
  cropImage,
  compressImage,
  addWatermark,
  rotateImage,
  convertImageFormat,
  generateThumbnail,
  applyGrayscale,
  applySepia,
  adjustBrightness,
  getImageInfo,
  batchProcessImages,
} from '@ttwrpz/zipline-client';

const client = createZiplineClient({
  baseUrl: process.env.ZIPLINE_URL!,
  token: process.env.ZIPLINE_TOKEN!,
});

// ==================== Example 1: Resize Before Upload ====================

async function resizeBeforeUpload() {
  const fileInput = document.querySelector<HTMLInputElement>('#image');
  const file = fileInput?.files?.[0];
  if (!file) return;

  // Get original dimensions
  const info = await getImageInfo(file);
  console.log('Original:', `${info.width}x${info.height}`, info.size);

  // Resize to max 1920x1080
  const resized = await resizeImage(file, {
    maxWidth: 1920,
    maxHeight: 1080,
    maintainAspectRatio: true,
    quality: 0.9,
    outputFormat: 'jpeg',
  });

  console.log('Resized:', resized.size);

  // Upload resized image
  const response = await client.uploadFiles([resized]);
  console.log('Uploaded:', response.files[0].url);
}

// ==================== Example 2: Compress Images ====================

async function compressBeforeUpload() {
  const fileInput = document.querySelector<HTMLInputElement>('#image');
  const file = fileInput?.files?.[0];
  if (!file) return;

  console.log('Original size:', (file.size / 1024 / 1024).toFixed(2), 'MB');

  // Compress with 70% quality
  const compressed = await compressImage(file, {
    quality: 0.7,
    maxWidth: 2000,
    maxHeight: 2000,
    outputFormat: 'jpeg',
  });

  console.log('Compressed size:', (compressed.size / 1024 / 1024).toFixed(2), 'MB');
  console.log('Reduction:', ((1 - compressed.size / file.size) * 100).toFixed(1), '%');

  // Upload compressed image
  const response = await client.uploadFiles([compressed]);
  console.log('Uploaded:', response.files[0].url);
}

// ==================== Example 3: Generate Thumbnails ====================

async function generateAndUploadThumbnails() {
  const fileInput = document.querySelector<HTMLInputElement>('#images');
  const files = Array.from(fileInput?.files || []);

  for (const file of files) {
    // Generate thumbnail
    const thumbnail = await generateThumbnail(file, 200);

    // Upload both original and thumbnail
    const [originalRes, thumbRes] = await Promise.all([
      client.uploadFiles([file], { format: 'random' }),
      client.uploadFiles([thumbnail], { 
        format: 'random',
        filename: `thumb_${file.name}`,
      }),
    ]);

    console.log('Original:', originalRes.files[0].url);
    console.log('Thumbnail:', thumbRes.files[0].url);
  }
}

// ==================== Example 4: Crop Image ====================

async function cropAndUpload() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  // Crop center 500x500
  const info = await getImageInfo(file);
  const centerX = (info.width - 500) / 2;
  const centerY = (info.height - 500) / 2;

  const cropped = await cropImage(file, {
    x: centerX,
    y: centerY,
    width: 500,
    height: 500,
    outputFormat: 'jpeg',
    quality: 0.9,
  });

  // Upload cropped image
  const response = await client.uploadFiles([cropped]);
  console.log('Uploaded cropped image:', response.files[0].url);
}

// ==================== Example 5: Add Text Watermark ====================

async function addTextWatermark() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  const watermarked = await addWatermark(file, {
    text: '© 2025 My Company',
    position: 'bottom-right',
    opacity: 0.7,
    fontSize: 24,
    color: 'white',
  });

  // Upload watermarked image
  const response = await client.uploadFiles([watermarked]);
  console.log('Uploaded:', response.files[0].url);
}

// ==================== Example 6: Add Image Watermark ====================

async function addImageWatermark() {
  const imageInput = document.querySelector<HTMLInputElement>('#image');
  const logoInput = document.querySelector<HTMLInputElement>('#logo');
  
  const image = imageInput?.files?.[0];
  const logo = logoInput?.files?.[0];
  
  if (!image || !logo) return;

  const watermarked = await addWatermark(image, {
    image: logo,
    position: 'bottom-right',
    opacity: 0.6,
  });

  const response = await client.uploadFiles([watermarked]);
  console.log('Uploaded:', response.files[0].url);
}

// ==================== Example 7: Rotate Image ====================

async function rotateAndUpload() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  // Rotate 90 degrees clockwise
  const rotated = await rotateImage(file, 90);

  const response = await client.uploadFiles([rotated]);
  console.log('Uploaded rotated image:', response.files[0].url);
}

// ==================== Example 8: Convert Format ====================

async function convertFormat() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  // Convert to WebP for better compression
  const converted = await convertImageFormat(file, 'webp', 0.85);

  console.log('Original:', file.type, (file.size / 1024).toFixed(2), 'KB');
  console.log('Converted:', 'image/webp', (converted.size / 1024).toFixed(2), 'KB');

  const response = await client.uploadFiles([converted]);
  console.log('Uploaded:', response.files[0].url);
}

// ==================== Example 9: Apply Filters ====================

async function applyFiltersAndUpload() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  // Apply grayscale
  const grayscale = await applyGrayscale(file);
  const grayscaleRes = await client.uploadFiles([grayscale], {
    filename: `grayscale_${file.name}`,
  });

  // Apply sepia
  const sepia = await applySepia(file);
  const sepiaRes = await client.uploadFiles([sepia], {
    filename: `sepia_${file.name}`,
  });

  console.log('Grayscale:', grayscaleRes.files[0].url);
  console.log('Sepia:', sepiaRes.files[0].url);
}

// ==================== Example 10: Adjust Brightness ====================

async function adjustImageBrightness() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  // Increase brightness by 30
  const brighter = await adjustBrightness(file, 30);

  const response = await client.uploadFiles([brighter]);
  console.log('Uploaded:', response.files[0].url);
}

// ==================== Example 11: Batch Process Images ====================

async function batchProcessAndUpload() {
  const fileInput = document.querySelector<HTMLInputElement>('#images');
  const files = Array.from(fileInput?.files || []);

  console.log(`Processing ${files.length} images...`);

  // Resize all images
  const processed = await batchProcessImages(
    files,
    (file) => resizeImage(file, {
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 0.85,
    }),
    (current, total) => {
      console.log(`Processed ${current}/${total}`);
    }
  );

  // Upload all processed images
  const response = await client.uploadFiles(processed);
  console.log(`Uploaded ${response.files.length} images`);

  response.files.forEach((file, i) => {
    console.log(`${i + 1}. ${file.url}`);
  });
}

// ==================== Example 12: Complete Image Pipeline ====================

async function completeImagePipeline() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  console.log('Starting image pipeline...');

  // 1. Get image info
  const info = await getImageInfo(file);
  console.log('Original:', info);

  // 2. Resize if too large
  let processed: Blob = file;
  if (info.width > 2000 || info.height > 2000) {
    console.log('Resizing...');
    processed = await resizeImage(file, {
      maxWidth: 2000,
      maxHeight: 2000,
    });
  }

  // 3. Compress
  console.log('Compressing...');
  processed = await compressImage(new File([processed], file.name), {
    quality: 0.85,
  });

  // 4. Add watermark
  console.log('Adding watermark...');
  processed = await addWatermark(new File([processed], file.name), {
    text: '© 2025',
    position: 'bottom-right',
    opacity: 0.5,
  });

  // 5. Convert to WebP
  console.log('Converting to WebP...');
  processed = await convertImageFormat(new File([processed], file.name), 'webp', 0.85);

  console.log('Final size:', (processed.size / 1024).toFixed(2), 'KB');

  // Upload
  const response = await client.uploadFiles([processed], {
    format: 'random',
  });

  console.log('Pipeline complete!');
  console.log('Uploaded:', response.files[0].url);
}

// ==================== Example 13: Image Comparison ====================

async function compareProcessingMethods() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  console.log('Original size:', (file.size / 1024).toFixed(2), 'KB');

  // Method 1: Just resize
  const method1 = await resizeImage(file, { maxWidth: 1920, quality: 0.9 });
  console.log('Method 1 (resize):', (method1.size / 1024).toFixed(2), 'KB');

  // Method 2: Compress
  const method2 = await compressImage(file, { quality: 0.7 });
  console.log('Method 2 (compress):', (method2.size / 1024).toFixed(2), 'KB');

  // Method 3: Resize + compress + WebP
  const resized = await resizeImage(file, { maxWidth: 1920 });
  const compressed = await compressImage(new File([resized], file.name), { quality: 0.8 });
  const method3 = await convertImageFormat(new File([compressed], file.name), 'webp', 0.85);
  console.log('Method 3 (all):', (method3.size / 1024).toFixed(2), 'KB');
}

// ==================== Example 14: Progressive Enhancement ====================

async function progressiveUpload() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  // Upload original in background
  const originalPromise = client.uploadFiles([file], {
    format: 'random',
    folderId: 'originals',
  });

  // Generate and upload thumbnail immediately
  const thumbnail = await generateThumbnail(file, 300);
  const thumbRes = await client.uploadFiles([thumbnail], {
    format: 'random',
    folderId: 'thumbnails',
  });

  console.log('Thumbnail ready:', thumbRes.files[0].url);

  // Wait for original
  const originalRes = await originalPromise;
  console.log('Original ready:', originalRes.files[0].url);
}

// ==================== Example 15: Responsive Image Set ====================

async function createResponsiveSet() {
  const file = document.querySelector<HTMLInputElement>('#image')?.files?.[0];
  if (!file) return;

  // Create multiple sizes
  const sizes = [
    { name: 'large', width: 1920 },
    { name: 'medium', width: 1280 },
    { name: 'small', width: 640 },
    { name: 'thumbnail', width: 200 },
  ];

  const results = await Promise.all(
    sizes.map(async (size) => {
      const resized = await resizeImage(file, {
        maxWidth: size.width,
        quality: 0.85,
      });

      const response = await client.uploadFiles([resized], {
        filename: `${size.name}_${file.name}`,
      });

      return {
        size: size.name,
        url: response.files[0].url,
      };
    })
  );

  console.log('Responsive set created:');
  results.forEach(r => {
    console.log(`${r.size}: ${r.url}`);
  });
}

// Export examples
export {
  resizeBeforeUpload,
  compressBeforeUpload,
  generateAndUploadThumbnails,
  cropAndUpload,
  addTextWatermark,
  addImageWatermark,
  rotateAndUpload,
  convertFormat,
  applyFiltersAndUpload,
  adjustImageBrightness,
  batchProcessAndUpload,
  completeImagePipeline,
  compareProcessingMethods,
  progressiveUpload,
  createResponsiveSet,
};
