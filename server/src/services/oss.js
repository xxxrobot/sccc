const OSS = require('ali-oss');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const { appRoot, isPackaged } = require('../paths');

// Load environment variables — try exe directory first (packaged), then source path
if (isPackaged) {
  dotenv.config({ path: path.join(appRoot, '.env') });
}
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

let client = null;
let isEnabled = false;
let baseUrl = '';

/**
 * Initialize OSS client lazily.
 * Only loads config when first used, returns null if not configured.
 * @returns {Object|null} OSS client instance or null
 */
function getClient() {
  if (client !== null) return client;

  const config = {
    region: process.env.OSS_REGION,
    accessKeyId: process.env.OSS_ACCESS_KEY_ID,
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
    bucket: process.env.OSS_BUCKET,
  };

  // Check if OSS is properly configured
  if (!config.region || !config.accessKeyId || !config.accessKeySecret || !config.bucket) {
    console.warn('[OSS] Not configured — skipping OSS operations.');
    client = null;
    isEnabled = false;
    return null;
  }

  // Check for placeholder values
  if (config.accessKeyId === 'your-access-key-id') {
    console.warn('[OSS] Using placeholder credentials — skipping OSS operations. Update .env to enable.');
    client = null;
    isEnabled = false;
    return null;
  }

  try {
    const ossBaseUrl = process.env.OSS_BASE_URL;
    if (ossBaseUrl) {
      // Use custom domain (cname) when OSS_BASE_URL is set
      const endpoint = ossBaseUrl.replace(/\/+$/, '');
      client = new OSS({
        endpoint,
        cname: true,
        accessKeyId: config.accessKeyId,
        accessKeySecret: config.accessKeySecret,
        bucket: config.bucket,
      });
      baseUrl = endpoint;
    } else {
      // Use default OSS endpoint
      client = new OSS(config);
      baseUrl = `https://${config.bucket}.${config.region}.aliyuncs.com`;
    }
    isEnabled = true;
    console.log(`[OSS] Client initialized successfully. Base URL: ${baseUrl}`);
    return client;
  } catch (error) {
    console.error('[OSS] Failed to initialize client:', error.message);
    client = null;
    isEnabled = false;
    return null;
  }
}

/**
 * Check if OSS is configured and enabled.
 * @returns {boolean}
 */
function isOssEnabled() {
  getClient(); // Ensure lazy init
  return isEnabled;
}

/**
 * Upload a local file to OSS.
 * The OSS key mirrors the local relative path structure.
 * @param {string} localFilePath - Absolute path to local file
 * @param {string} ossKey - Target OSS object key (e.g., "images/xxx.png")
 * @returns {Promise<{url: string, key: string}|null>} OSS URL and key, or null on failure
 */
async function uploadFile(localFilePath, ossKey) {
  const ossClient = getClient();
  if (!ossClient) {
    console.warn(`[OSS] Skipping upload — OSS not configured.`);
    return null;
  }

  try {
    // Read file content
    const fileContent = fs.readFileSync(localFilePath);
    const result = await ossClient.put(ossKey, Buffer.from(fileContent), {
      headers: {
        'Cache-Control': 'public, max-age=31536000',
      },
    });

    // Always use baseUrl (respects custom domain) for consistent URL construction
    const url = `${baseUrl}/${ossKey}`;
    console.log(`[OSS] Uploaded: ${ossKey} -> ${url}`);
    return { url, key: ossKey };
  } catch (error) {
    console.error(`[OSS] Failed to upload ${ossKey}:`, error.message);
    return null;
  }
}

/**
 * Upload a buffer as a file to OSS.
 * Useful for uploading generated content not saved to disk.
 * @param {Buffer} buffer - File content
 * @param {string} ossKey - Target OSS object key
 * @param {string} contentType - MIME type
 * @returns {Promise<{url: string, key: string}|null>}
 */
async function uploadBuffer(buffer, ossKey, contentType = 'image/png') {
  const ossClient = getClient();
  if (!ossClient) return null;

  try {
    const result = await ossClient.put(ossKey, buffer, {
      headers: {
        'Cache-Control': 'public, max-age=31536000',
        'Content-Type': contentType,
      },
    });

    const url = `${baseUrl}/${ossKey}`;
    console.log(`[OSS] Uploaded buffer: ${ossKey} -> ${url}`);
    return { url, key: ossKey };
  } catch (error) {
    console.error(`[OSS] Failed to upload buffer ${ossKey}:`, error.message);
    return null;
  }
}

/**
 * Get a public URL for an OSS object.
 * @param {string} ossKey - OSS object key
 * @returns {string|null}
 */
function getUrl(ossKey) {
  if (!getClient()) return null;
  return `${baseUrl}/${ossKey}`;
}

/**
 * Delete a file from OSS.
 * @param {string} ossKey - OSS object key to delete
 * @returns {Promise<boolean>} success status
 */
async function deleteFile(ossKey) {
  const ossClient = getClient();
  if (!ossClient) return false;

  try {
    await ossClient.delete(ossKey);
    console.log(`[OSS] Deleted: ${ossKey}`);
    return true;
  } catch (error) {
    console.error(`[OSS] Failed to delete ${ossKey}:`, error.message);
    return false;
  }
}

/**
 * List all certificate files in OSS with a given prefix.
 * @param {string} prefix - OSS key prefix (e.g., "images/" or "qrcodes/")
 * @returns {Promise<Array<{name: string, url: string, size: number, lastModified: Date}>>}
 */
async function listFiles(prefix = '') {
  const ossClient = getClient();
  if (!ossClient) return [];

  try {
    const result = await ossClient.list({ prefix }, {});
    return (result.objects || []).map(obj => ({
      name: obj.name,
      url: `${baseUrl}/${obj.name}`,
      size: obj.size,
      lastModified: obj.lastModified,
    }));
  } catch (error) {
    console.error(`[OSS] Failed to list files with prefix "${prefix}":`, error.message);
    return [];
  }
}

module.exports = {
  uploadFile,
  uploadBuffer,
  getUrl,
  deleteFile,
  listFiles,
  isOssEnabled,
};
