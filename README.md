# AudioSphere

**AudioSphere** is a modern, cross-platform music player and streaming web app that bridges cloud streaming, personal MP3 uploads, and local playback.

## Live Demo

* **Web App (Vercel):** https://audio-sphere.vercel.app/
* **Backend API (Render):** https://audiosphere-rs14.onrender.com

---

## Features Implemented

### Web Application (`web/`)
* **React + TypeScript + Tailwind CSS v3** SPA with dark Spotify-inspired UI (`Home`, `Search`, `Your Library`, `PlaylistView`, `AlbumView`, `ArtistView`).
* **Live Music Discovery & Streaming (Audius API):** Streams trending tracks and real-time search results directly via the Audius v1 API with cover artwork.
* **Personal MP3 Uploads:** Drag-and-drop audio upload modal (`MP3`, `WAV`, `OGG`, `M4A`, `FLAC`) with automatic filename metadata parsing and duration detection.
* **Authentication & Cloud Sync:** JWT-based sign-up / login (`LoginModal`) that syncs **Liked Songs**, **Custom Playlists**, **Uploaded MP3s**, and **Listening History** in MongoDB (with automatic `localStorage` fallback when logged out).
* **Profile, Account & Settings (`AccountModal`):** Edit display name, view listening/library stats, change password, and configure Equalizer, Playback Speed, and Crossfade preferences.
* **Admin Analytics Dashboard (`/admin`):** Tracks Total Users, Monthly Signups (6-month chart), Daily/Monthly Active Users (DAU/MAU), Cloud Playlists, Uploaded MP3s, Top Played Tracks, and Registered Users.
* **Web Audio Engine:** Live 3-band Equalizer presets (`Normal`, `Bass Boost`, `Treble`, `Vocal`, `Classical`, `Rock`, `Electronic`), real-time frequency **Visualizer**, playback speed (`0.5x`–`2x`), crossfade, shuffle/repeat, sleep timer, draggable queue, and keyboard shortcuts.
* **PWA & E2E Testing:** Installable Progressive Web App (`vite-plugin-pwa`) and a 58-test Playwright E2E test suite.

### Backend API (`backend/`)
* **Node.js + Express + MongoDB (Mongoose)** server with `cors` and JWT auth middleware (`bcryptjs` + `jsonwebtoken`).
* **Endpoints:**
  * `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password`
  * `GET /api/tracks`, `GET /api/tracks/search`, `GET /api/tracks/:id`, `POST /api/tracks/upload` (`multer`), `DELETE /api/tracks/:id`
  * `GET /api/library`, `POST /api/library/likes/toggle`, `POST/PUT/DELETE /api/library/playlists`
  * `GET /api/audius/trending`, `GET /api/audius/search`
  * `GET /api/history`, `POST /api/history`, `GET /api/history/recommendations`
  * `GET /api/admin/stats` (Admin analytics: users, MAU/DAU, monthly signups, plays)
* **Database Seeding:** `node scripts/seed.js` populates starter tracks and a demo user (`demo@demo.com` / `demo1234`).

### Android App (`android/`)
* **Kotlin + Jetpack Compose + Material 3** UI (`HomeScreen`, `LibraryScreen`, `SearchScreen`, `NowPlayingScreen`).
* **Media3 (ExoPlayer)** foreground playback service (`AudioPlayerService`) with notification controls.
* **Local Library:** Room database + `MediaStore` scanner (`LocalMediaSource`) for offline device audio playback and search.

---

## Tech Stack

| Component | Technology |
| :--- | :--- |
| **Web** | React 19, TypeScript, Vite, Tailwind CSS v3, Web Audio API, `vite-plugin-pwa`, Playwright |
| **Backend** | Node.js, Express, MongoDB / Mongoose, JWT, `bcryptjs`, `multer`, Audius v1 API |
| **Android** | Kotlin, Jetpack Compose, Media3 (ExoPlayer), Room |

---

## Project Structure

```text
AudioSphere/
  ├── android/      # Native Android Application (Kotlin / Jetpack Compose)
  ├── web/          # Web Client (React / TypeScript / Vite / Playwright)
  └── backend/      # API Server (Node.js / Express / MongoDB)
```

---

## Getting Started (Local Development)

### 1. Backend
```bash
cd backend
npm install
# Copy .env.example to .env and set MONGO_URI and JWT_SECRET
node scripts/seed.js
npm start
```

### 2. Web App
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:5173/` (Vite proxies `/api` and `/uploads` to `http://localhost:5000`).

### 3. Run E2E Tests
```bash
cd web
npm test
```

### 4. Android
Open `android/` in Android Studio and sync Gradle. See [CONTRIBUTING.md](CONTRIBUTING.md) for emulator and SDK setup details.

---

## Deployment Guide (Vercel + Backend + MongoDB Atlas)

1. **Database (MongoDB Atlas):** Create a free cluster, allow network access (`0.0.0.0/0`), copy your `MONGO_URI`, and seed it once (`MONGO_URI="..." node scripts/seed.js`).
2. **Backend (Render / Railway):** Deploy `backend/` with `npm install` and `npm start`, setting `MONGO_URI` and `JWT_SECRET` in environment variables.
3. **Frontend (Vercel):** Import this repo on [Vercel](https://vercel.com), set **Root Directory** to `web`, **Build Command** to `npm run build`, **Output Directory** to `dist`, and add environment variable:
   ```text
   VITE_API_URL=https://<your-backend-url>
   ```
   (`web/vercel.json` is already included for SPA routing.)
