# FaceVault Desktop Companion

Cross-platform desktop app that scans local photo folders, detects faces, and syncs with your FaceVault cloud library.

## Features

- 🗂️ **Permission-based folder access** - Only scans folders you explicitly approve
- 🔍 **Recursive directory scanning** - Handles nested folders, RAW folders, edited folders, event folders
- 👁️ **Background watcher** - Auto-detects new images using chokidar
- ☁️ **Cloud sync** - Uploads indexed photos to FaceVault backend
- 🎨 **Dark mode UI** - Matches the web app's photography studio aesthetic
- 💾 **Persistent settings** - Folder permissions persist across app restarts
- 🔔 **Desktop notifications** - Alerts when indexing completes

## Supported Formats

- **Images**: JPG, JPEG, PNG, BMP, WebP
- **Coming soon**: RAW files (CR2, NEF, ARW, DNG)

## Build Instructions

### Prerequisites

- Node.js 18+ installed
- Yarn package manager

### Install dependencies

```bash
cd /app/desktop
yarn install
```

### Run in development mode

```bash
yarn start
# OR with devtools
yarn dev
```

### Build for distribution

```bash
# Build for all platforms (requires appropriate OS)
yarn build

# Platform-specific builds
yarn build:mac    # macOS (.dmg, .zip)
yarn build:win    # Windows (.exe installer, portable)
yarn build:linux  # Linux (.AppImage, .deb)
```

Built installers are placed in `/app/desktop/dist/`

## Architecture

```
/app/desktop/
├── package.json          # Dependencies & electron-builder config
├── main.js              # Main process (Node.js) - IPC handlers, window management
├── preload.js           # Context bridge for secure IPC
├── scanner.js           # File scanning & chokidar watcher logic
└── renderer/
    ├── index.html       # UI markup
    ├── styles.css       # Dark mode styles (Outfit + Manrope fonts)
    └── renderer.js      # UI interactions & state management
```

### How it works

1. **User grants permission** via native folder picker (Electron dialog)
2. **Recursive scan** reads all image files in the folder and subfolders
3. **Upload to backend** - Each image sent to `/api/upload-image` endpoint
4. **Backend processes** - Uses face_recognition library to detect and encode faces
5. **Results stored** in PostgreSQL + FAISS vector index
6. **Background watcher** - Chokidar watches for new files, auto-indexes them
7. **Settings persist** via electron-store (JSON file in user's app data)

## Security

- ✅ **Context isolation enabled** - Renderer has no direct Node.js access
- ✅ **Permission dialogs** - Explicit user consent for folder access
- ✅ **CSP headers** - Content Security Policy prevents XSS
- ✅ **No hidden scanning** - Only scans folders user explicitly adds
- ✅ **Secure API communication** - HTTPS for cloud sync

## Configuration

Default backend URL can be changed in **Settings** tab:
- Production: `https://face-match-hub-1.preview.emergentagent.com`
- Local dev: `http://localhost:8001`

## Troubleshooting

### Node modules fail on different platforms
```bash
rm -rf node_modules
yarn install
```

### Electron native build issues on Linux
```bash
sudo apt install libnss3 libatk-bridge2.0-0 libgtk-3-0
```

### Watcher not detecting new files on large folders
Increase OS file watcher limits:
```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```
