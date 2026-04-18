# FaceVault - AI Photo Search Platform - PRD

## Original Problem Statement
Professional AI Photo Search Platform for photoshoot studios, similar to Google Photos / iPhone Gallery People Detection. Upload one photo of a person → system finds ALL matching photos using face recognition.

## Architecture
- **Backend**: FastAPI + face_recognition (dlib) + FAISS + PostgreSQL (Supabase with pgvector)
- **Frontend**: React + Tailwind + Shadcn (dark mode, modern AI SaaS + Photography Studio design)
- **Database Schema**: persons, faces (with vector embeddings), images, face_images, folders
- **Face Recognition**: 128-dim embeddings, HOG detection, cosine/L2 similarity

## User Personas
1. **Professional Photographer** - Manages thousands of event photos, needs to find all photos of specific clients quickly
2. **Studio Admin** - Manages folders, events, and photo library
3. **Customer (future)** - Uses selfie login to find their event photos

## Core Requirements (Static)
1. Face detection and encoding from uploaded images
2. Store face embeddings in PostgreSQL (pgvector) + FAISS index
3. Search matching faces when user uploads a query image
4. Event-based filtering
5. Folder/photo management
6. Persistent storage with metadata

## Implemented Features (Phase 1 - MVP)
**Date: Feb 2026**
- Backend FastAPI with 8 endpoints: /upload-image, /search-face, /images/{id}, /images, /stats, /health, /indexed-paths, /desktop-version
- PostgreSQL database with pgvector extension (Supabase)
- FAISS index for fast vector similarity search
- Face detection and encoding using face_recognition library
- React frontend with 5 pages: Dashboard, Face Search, Upload Photos, Gallery, Folder Management
- Dark mode professional UI (Outfit + Manrope fonts)
- Sidebar navigation, stats cards, drag-and-drop upload
- AI scanning animation on face search
- Event filtering in gallery

## Implemented Features (Phase 2 - Desktop Companion App)
**Date: Feb 2026**
- Full Electron desktop app at `/app/desktop/`
- Main process (main.js): Window management, IPC handlers, folder permissions, settings persistence
- Scanner module (scanner.js): Recursive folder scan, chokidar file watcher, batch upload to backend
- Preload (preload.js): Secure context bridge for renderer-main communication
- Renderer UI: Dark-mode interface with 3 pages (Folders, Activity, Settings)
  - Real-time scan progress bars
  - Live activity log with color-coded events
  - Configurable backend URL
  - Auto-scan on startup toggle
- Build configuration for macOS (.dmg), Windows (.exe), Linux (.AppImage) via electron-builder
- Desktop notifications on indexing completion
- Persistent folder permissions via electron-store

## Prioritized Backlog (P0/P1/P2)

### P0 (Critical - Next)
- ✅ ~~Desktop Electron app for filesystem access~~ **DONE**
- ✅ ~~Local folder scanning with permissions~~ **DONE**
- ✅ ~~Background file watcher for auto-indexing~~ **DONE**
- Build & publish pre-compiled installers (macOS, Windows, Linux)
- Add WebSocket for real-time sync status updates

### P1 (Important)
- Person clustering (auto-group faces using DBSCAN on embeddings)
- Person album view with auto-generated labels
- Bulk download selected photos
- Customer selfie login (public search)
- Face region cropping for thumbnails
- RAW file support (CR2, NEF, ARW, DNG) in desktop scanner

### P2 (Nice to have)
- Event gallery sharing with links
- Photographer admin panel
- Photo metadata editing
- Advanced search filters (date, location)
- Face tagging and naming
- Privacy controls
- Auto-update for desktop app

## Next Tasks
1. Build pre-compiled installers for each platform
2. Implement person clustering using DBSCAN on embeddings
3. Create Person Album view page
4. Add download/export functionality
5. Deploy to production
