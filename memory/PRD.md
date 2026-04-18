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
- Backend FastAPI with 6 endpoints: /upload-image, /search-face, /images/{id}, /images, /stats, /health
- PostgreSQL database with pgvector extension (Supabase)
- FAISS index for fast vector similarity search
- Face detection and encoding using face_recognition library
- React frontend with 5 pages: Dashboard, Face Search, Upload Photos, Gallery, Folder Management
- Dark mode professional UI (Outfit + Manrope fonts)
- Sidebar navigation, stats cards, drag-and-drop upload
- AI scanning animation on face search
- Event filtering in gallery

## Prioritized Backlog (P0/P1/P2)

### P0 (Critical - Next)
- Desktop Electron app for filesystem access
- Local folder scanning with permissions
- Background file watcher for auto-indexing

### P1 (Important)
- Person clustering (auto-group faces)
- Person album view with auto-generated labels
- Bulk download selected photos
- Customer selfie login (public search)
- Face region cropping for thumbnails

### P2 (Nice to have)
- Event gallery sharing with links
- Photographer admin panel
- Photo metadata editing
- Advanced search filters (date, location)
- Face tagging and naming
- Privacy controls

## Next Tasks
1. Build Electron desktop companion app
2. Implement person clustering using DBSCAN on embeddings
3. Create Person Album view page
4. Add download/export functionality
5. Deploy to production
