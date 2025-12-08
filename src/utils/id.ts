import crypto from 'crypto';

/**
 * Generates a URL-safe shareable ID.
 * Uses Node's crypto for good randomness while keeping the implementation
 * CommonJS-friendly to avoid ESM interop issues with external libraries.
 */
export function generateShareId(length = 16): string {
  // Generate bytes, base64-url encode, and trim/pad to requested length.
  const raw = crypto.randomBytes(length);
  return raw
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
    .slice(0, length);
}


