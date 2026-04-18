const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');
const axios = require('axios');
const FormData = require('form-data');

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.bmp', '.webp'];
const RAW_EXTENSIONS = ['.raw', '.cr2', '.nef', '.arw', '.dng'];

const activeWatchers = new Map();
const scanStatus = new Map();
const uploadQueues = new Map();

function isImageFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return IMAGE_EXTENSIONS.includes(ext);
}

function isRawFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return RAW_EXTENSIONS.includes(ext);
}

async function uploadImage(filePath, backendUrl, eventName = null) {
  try {
    const form = new FormData();
    const fileStream = fs.createReadStream(filePath);
    form.append('file', fileStream, { filename: path.basename(filePath) });

    if (eventName) {
      form.append('event_name', eventName);
    }

    const response = await axios.post(
      `${backendUrl}/api/upload-image`,
      form,
      {
        headers: form.getHeaders(),
        maxContentLength: 50 * 1024 * 1024,
        maxBodyLength: 50 * 1024 * 1024,
        timeout: 60000
      }
    );

    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function scanDirectoryRecursively(dirPath) {
  const files = [];
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;

      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        files.push(...scanDirectoryRecursively(fullPath));
      } else if (entry.isFile() && isImageFile(fullPath)) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error scanning ${dirPath}:`, error.message);
  }
  return files;
}

async function startScanner(folderPath, backendUrl, callbacks = {}) {
  if (activeWatchers.has(folderPath)) {
    console.log(`Already watching ${folderPath}`);
    return;
  }

  const { onProgress, onComplete, onError, onFileAdded } = callbacks;

  scanStatus.set(folderPath, {
    status: 'scanning',
    total: 0,
    processed: 0,
    indexed: 0,
    newIndexed: 0,
    errors: 0
  });

  // Initial scan - get all existing files
  try {
    const allFiles = scanDirectoryRecursively(folderPath);
    const status = scanStatus.get(folderPath);
    status.total = allFiles.length;
    scanStatus.set(folderPath, status);

    if (onProgress) {
      onProgress({ ...status, currentFile: null, phase: 'scanning' });
    }

    const eventName = path.basename(folderPath);

    // Process files in batches
    for (let i = 0; i < allFiles.length; i++) {
      if (!scanStatus.has(folderPath)) break; // Cancelled

      const filePath = allFiles[i];
      const result = await uploadImage(filePath, backendUrl, eventName);

      const currentStatus = scanStatus.get(folderPath);
      if (!currentStatus) break;

      currentStatus.processed = i + 1;
      if (result.success) {
        if (result.data.faces_detected > 0) {
          currentStatus.indexed++;
          currentStatus.newIndexed++;
        }
      } else {
        currentStatus.errors++;
      }
      scanStatus.set(folderPath, currentStatus);

      if (onProgress) {
        onProgress({
          ...currentStatus,
          currentFile: path.basename(filePath),
          phase: 'processing'
        });
      }
    }

    const finalStatus = scanStatus.get(folderPath);
    if (finalStatus) {
      finalStatus.status = 'watching';
      scanStatus.set(folderPath, finalStatus);

      if (onComplete) {
        onComplete({ ...finalStatus, phase: 'complete' });
      }
    }

    // Start watching for new files
    const watcher = chokidar.watch(folderPath, {
      ignored: /(^|[/\\])\../, // ignore dot files
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 2000,
        pollInterval: 100
      }
    });

    watcher.on('add', async (filePath) => {
      if (!isImageFile(filePath)) return;

      if (onFileAdded) {
        onFileAdded({ filePath, filename: path.basename(filePath) });
      }

      const eventName = path.basename(folderPath);
      const result = await uploadImage(filePath, backendUrl, eventName);

      const status = scanStatus.get(folderPath);
      if (status) {
        status.total++;
        status.processed++;
        if (result.success && result.data.faces_detected > 0) {
          status.indexed++;
          status.newIndexed++;
        }
        scanStatus.set(folderPath, status);

        if (onProgress) {
          onProgress({
            ...status,
            currentFile: path.basename(filePath),
            phase: 'watching'
          });
        }
      }
    });

    watcher.on('error', (error) => {
      if (onError) onError({ message: error.message });
    });

    activeWatchers.set(folderPath, watcher);

  } catch (error) {
    if (onError) onError({ message: error.message });
    scanStatus.delete(folderPath);
  }
}

function stopScanner(folderPath) {
  const watcher = activeWatchers.get(folderPath);
  if (watcher) {
    watcher.close();
    activeWatchers.delete(folderPath);
  }
  scanStatus.delete(folderPath);
}

function cancelScan(folderPath) {
  stopScanner(folderPath);
}

function getScanStatus(folderPath) {
  return scanStatus.get(folderPath) || { status: 'idle' };
}

module.exports = {
  startScanner,
  stopScanner,
  cancelScan,
  getScanStatus
};
