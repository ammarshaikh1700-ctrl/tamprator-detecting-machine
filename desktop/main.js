const { app, BrowserWindow, ipcMain, dialog, shell, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');
const { startScanner, stopScanner, getScanStatus, cancelScan } = require('./scanner');

const store = new Store({
  defaults: {
    backendUrl: 'https://face-match-hub-1.preview.emergentagent.com',
    folders: [],
    autoScan: true,
    totalIndexed: 0,
    lastSync: null
  }
});

let mainWindow = null;
let scannerProcess = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0f172a',
    title: 'FaceVault Desktop',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  // Auto-resume watchers on app start
  const folders = store.get('folders', []);
  if (store.get('autoScan') && folders.length > 0) {
    folders.forEach(folder => {
      if (folder.watching && fs.existsSync(folder.path)) {
        startScanner(folder.path, store.get('backendUrl'), {
          onProgress: (data) => mainWindow?.webContents.send('scan:progress', data),
          onComplete: (data) => mainWindow?.webContents.send('scan:complete', data),
          onError: (data) => mainWindow?.webContents.send('scan:error', data)
        });
      }
    });
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.handle('dialog:selectFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select a folder to index',
    properties: ['openDirectory', 'createDirectory'],
    message: 'FaceVault needs your permission to scan this folder for faces'
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const folderPath = result.filePaths[0];
  const folders = store.get('folders', []);

  if (folders.some(f => f.path === folderPath)) {
    return { error: 'Folder already added' };
  }

  const newFolder = {
    path: folderPath,
    name: path.basename(folderPath),
    addedAt: new Date().toISOString(),
    lastScanned: null,
    totalImages: 0,
    indexedImages: 0,
    watching: false,
    status: 'pending'
  };

  folders.push(newFolder);
  store.set('folders', folders);

  return newFolder;
});

ipcMain.handle('folders:list', () => {
  return store.get('folders', []);
});

ipcMain.handle('folders:remove', (event, folderPath) => {
  const folders = store.get('folders', []);
  const filtered = folders.filter(f => f.path !== folderPath);
  store.set('folders', filtered);
  stopScanner(folderPath);
  return filtered;
});

ipcMain.handle('folder:scan', async (event, folderPath) => {
  const folders = store.get('folders', []);
  const folder = folders.find(f => f.path === folderPath);
  if (!folder) return { error: 'Folder not found' };

  folder.status = 'scanning';
  folder.watching = true;
  store.set('folders', folders);

  startScanner(folderPath, store.get('backendUrl'), {
    onProgress: (data) => mainWindow?.webContents.send('scan:progress', { ...data, folderPath }),
    onComplete: (data) => {
      const folders = store.get('folders', []);
      const folder = folders.find(f => f.path === folderPath);
      if (folder) {
        folder.lastScanned = new Date().toISOString();
        folder.totalImages = data.total;
        folder.indexedImages = data.indexed;
        folder.status = 'watching';
        store.set('folders', folders);
      }
      store.set('totalIndexed', (store.get('totalIndexed', 0)) + data.newIndexed);
      store.set('lastSync', new Date().toISOString());
      mainWindow?.webContents.send('scan:complete', { ...data, folderPath });

      if (Notification.isSupported() && data.newIndexed > 0) {
        new Notification({
          title: 'FaceVault - Indexing Complete',
          body: `Indexed ${data.newIndexed} new faces from ${path.basename(folderPath)}`
        }).show();
      }
    },
    onError: (data) => {
      const folders = store.get('folders', []);
      const folder = folders.find(f => f.path === folderPath);
      if (folder) {
        folder.status = 'error';
        store.set('folders', folders);
      }
      mainWindow?.webContents.send('scan:error', { ...data, folderPath });
    },
    onFileAdded: (data) => mainWindow?.webContents.send('scan:fileAdded', { ...data, folderPath })
  });

  return { success: true };
});

ipcMain.handle('folder:cancel', (event, folderPath) => {
  cancelScan(folderPath);
  const folders = store.get('folders', []);
  const folder = folders.find(f => f.path === folderPath);
  if (folder) {
    folder.status = 'pending';
    folder.watching = false;
    store.set('folders', folders);
  }
  return { success: true };
});

ipcMain.handle('settings:get', () => {
  return {
    backendUrl: store.get('backendUrl'),
    autoScan: store.get('autoScan'),
    totalIndexed: store.get('totalIndexed', 0),
    lastSync: store.get('lastSync')
  };
});

ipcMain.handle('settings:update', (event, settings) => {
  if (settings.backendUrl !== undefined) store.set('backendUrl', settings.backendUrl);
  if (settings.autoScan !== undefined) store.set('autoScan', settings.autoScan);
  return store.store;
});

ipcMain.handle('open:external', (event, url) => {
  shell.openExternal(url);
});

ipcMain.handle('open:folder', (event, folderPath) => {
  shell.openPath(folderPath);
});

ipcMain.handle('scan:status', (event, folderPath) => {
  return getScanStatus(folderPath);
});
