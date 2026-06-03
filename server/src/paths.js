const path = require('path');
const fs = require('fs');

/**
 * Detect if running inside a pkg-packaged executable.
 * process.pkg is only defined when running in a pkg snapshot.
 */
const isPackaged = !!(process.pkg);

/**
 * Application root directory.
 * - When packaged: directory where the .exe is located (writable)
 * - When developing: server/ directory
 */
const appRoot = isPackaged
  ? path.dirname(process.execPath)
  : path.join(__dirname, '..');

/**
 * Writable data directories (outside pkg snapshot).
 * SQLite DB and generated files all go under here.
 */
const dataDir = path.join(appRoot, 'data');
const publicDataDir = path.join(dataDir, 'public');

/**
 * Specific writable subdirectories.
 */
const dirs = {
  data: dataDir,
  images: path.join(publicDataDir, 'images'),
  qrcodes: path.join(publicDataDir, 'qrcodes'),
  labels: path.join(publicDataDir, 'labels'),
};

// Ensure all writable directories exist
Object.values(dirs).forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

module.exports = { appRoot, dataDir, publicDataDir, dirs, isPackaged };
