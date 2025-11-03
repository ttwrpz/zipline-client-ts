# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-11-03

### Added
- Initial release of Zipline TypeScript Client
- Full TypeScript support with complete type definitions
- File upload support (single and multiple files)
- Chunked upload for large files with progress tracking
- File management (get, list, update, delete)
- Folder management (create, list, update, delete)
- User operations (stats, token management, recent files)
- System information (health check, version, stats)
- Comprehensive error handling
- Helper functions (formatBytes, parseRelativeTime, createDeletionDate)
- Support for all Zipline upload options
- Browser and Node.js compatibility
- Complete documentation and examples

### Bulk Operations (NEW)
- Bulk upload with retry logic and parallel processing
- Bulk delete with progress tracking
- Bulk update for file metadata
- Bulk move files to folders
- Bulk set expiration dates
- Configurable concurrency and retry settings
- Progress callbacks for real-time updates
- Statistics and result filtering
- Continue on error option

### Download Operations (NEW)
- Download files with progress tracking
- Download as Blob, Base64, ArrayBuffer, or Text
- Download multiple files as ZIP
- Stream downloads for large files
- Node.js file system integration
- Browser download triggers
- Speed and time remaining calculations

### Validation Utilities (NEW)
- Comprehensive file validation
- Size, type, and extension validation
- Image dimension validation
- Video duration validation
- Custom validation rules
- Validation presets (images, videos, documents, avatars)
- File signature checking (magic numbers)
- Filename sanitization
- Batch validation
- Filter valid/invalid files

### Image Processing (NEW)
- Resize images with aspect ratio control
- Crop images to specific dimensions
- Compress images with quality settings
- Add text or image watermarks
- Rotate images
- Convert image formats (JPEG, PNG, WebP)
- Generate thumbnails
- Apply filters (grayscale, sepia)
- Adjust brightness
- Batch image processing
- Custom filters support
- Canvas integration

### Features
- Upload single or multiple files
- Large file upload with chunking
- Progress tracking for uploads
- Batch upload with error handling
- File compression options
- Custom domains support
- Password protection
- View limits
- Deletion schedules
- GPS metadata removal
- Custom embed information
- Folder organization
- User statistics
- Token management

---

For more information, see the [README](./README.md).
