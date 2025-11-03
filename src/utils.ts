/**
 * Utility functions for Zipline
 */

/**
 * Format bytes to human-readable size
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Parse relative time string (e.g., "1d", "2h", "30m") to milliseconds
 */
export function parseRelativeTime(timeStr: string): number {
  const units: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
  };

  const match = timeStr.match(/^(\d+)([smhdw])$/);
  if (!match) {
    throw new Error('Invalid time format. Use format like: 1d, 2h, 30m');
  }

  const [, amount, unit] = match;
  return parseInt(amount) * units[unit];
}

/**
 * Create a deletion date header value
 * @param value - Either a Date object or relative time string (e.g., "1d")
 */
export function createDeletionDate(value: Date | string): string {
  if (value instanceof Date) {
    return `date=${value.toISOString()}`;
  }
  return value;
}
