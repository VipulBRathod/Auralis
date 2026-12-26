# Music Soulmate — Project Memory

> This file is the verified handoff log for future development sessions. Update it after every meaningful implementation change. Do not claim files or features work unless they have been inspected and tested.

## 1. Project identity

- **Project:** Music Soulmate
- **Product:** Music-centred social networking web application.
- **Core differentiator:** Suggest people based on similarity in their music tastes.
- **Initial architecture:** MERN modular monolith.
- **Primary client:** React web application.

## 2. Confirmed product decisions

- Music Soulmate Finder is the signature feature.
- Suggestions compare user music preferences and show an explainable compatibility estimate.
- Users can send/receive friend requests and manage friends.
- Users can have private chats with friends.
- Users can create music stories with uploaded images, editable text, fonts, colours and filters.
- Story music integration must use authorized provider functionality.
- The product is a social platform, not an unlicensed music-streaming service.

## 3. Planned technology

- Frontend: React + Vite + Tailwind CSS.
- Backend: Node.js + Express.
- Database: MongoDB + Mongoose.
- Real-time chat: Socket.IO.
- Story editor: Fabric.js or an approved maintained canvas library.
- Media: Cloudinary or equivalent.
- Music: authorized metadata/playback provider.

These are planned choices, not verified installed dependencies.

## 4. Repository and implementation status

### Repository access

- The application workspace is in `project/`.
- The prior workspace contained only an empty `project/server.py`; that placeholder has been removed.
- Phase 0 scaffolding now includes a React/Vite client and Express/Mongoose server.

### Working files

- **Client:** `project/client/` — React, Vite, Tailwind CSS and React Router scaffold.
- **Server:** `project/server/` — Express app, MongoDB connection setup and health endpoint.
- **Environment:** `project/.env.example` documents local settings; ignored `project/.env` points to the local MongoDB database.
- **Database:** MongoDB Community Server 9.0.9 is installed and running as a Windows service; Mongoose connects to `auralis`.
- **Current implementation phase:** Phase 2 complete; proceed to Phase 3 when requested.

### Feature status

| Feature                        | Status      | Evidence                                                                                      |
| ------------------------------ | ----------- | --------------------------------------------------------------------------------------------- |
| Phase 0 application foundation | Complete    | Client and API return HTTP 200; API confirms MongoDB connection; checks pass                  |
| Authentication                 | Complete    | Registration, login, logout, secure opaque sessions and protected API routes verified         |
| User profiles                  | Complete    | Authenticated profile view/update, username uniqueness and discovery preference verified      |
| Music taste profiles           | Complete    | Protected GET/PUT API, MongoDB persistence, completion state and Taste Onboarding UI verified |
| Soulmate matching              | Not started | Phase 3                                                                                       |
| Friend requests                | Not started | Phase 4                                                                                       |
| Friends list                   | Not started | Phase 4                                                                                       |
| Messaging                      | Not started | Phase 5                                                                                       |
| Music stories                  | Not started | Phase 6                                                                                       |
| Notifications                  | Not started | Phase 7                                                                                       |
| Deployment                     | Not started | Phase 8                                                                                       |

## 5. Current documentation package

- `project-requirements.md` — product scope, target users and features.
- `Architecture.md` — application flow, architecture, folders, database and stack.
- `rules.md` — engineering standards, error handling, security and AI boundaries.
- `phases.md` — implementation phases and acceptance criteria.
- `design.md` — colours, typography and UI guidelines.
- `memory.md` — verified project handoff and status.

## 6. Next action

1. Begin Phase 3 when requested, using the verified music profile input structure.
2. Preserve the existing authentication, profile and music taste profile behavior.

## 7. Update log

### Documentation baseline

- Created the initial product and engineering documentation package.
- No application implementation or tests were performed.
- Repository integration remains pending.

### Phase 0 foundation started

- Added a Vite/React/Tailwind client, application shell and client-side routes under `project/client/`.
- Added an Express/Mongoose server, `/api/health`, environment example, lint/test/format scripts and database readiness reporting under `project/server/`.
- No authentication UI or authentication feature has been implemented.
- Verified `npm test` (3 tests), `npm run lint`, `npm run format:check`, `npm run build`, and `npm audit` (0 vulnerabilities) from `project/`.
- Installed MongoDB Community Server 9.0.9 and verified its Windows service is running.
- Created ignored `project/.env` from `.env.example` with the local development URI.
- Started client and server locally; the client returned HTTP 200 and `/api/health` returned `{"status":"ok","database":"connected"}`.
- Phase 0 acceptance criteria are verified; Phase 0 is complete.

### Phase 1 authentication and profiles

- Added server-side opaque sessions with HTTP-only, SameSite cookies and seven-day expiry.
- Added built-in Node `scrypt` password hashing.
- Added registration, login, logout, authenticated session restoration and protected profile APIs.
- Added profile editing for username, display name, bio, photo URL and discovery preference.
- Added React registration, login, protected profile routing, session restoration and logout flows.
- Added API tests for registration, login, invalid credentials, profile updates, username uniqueness, protected access and logout.
- Verified `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, and live endpoint probes.
- Phase 1 acceptance criteria are verified; Phase 1 is complete.

### Phase 2 music taste profile

- Added a unique `musicProfiles` document per authenticated user.
- Added protected `GET /api/music-profile` and `PUT /api/music-profile` routes.
- Added validation for favourite artists, songs, genres and languages.
- Added duplicate detection, 20-entry limits and completion-state calculation.
- Aligned completion with the Stitch onboarding minimums: 3 genres, 2 artists, 2 songs and 2 languages.
- Added a Taste Onboarding page using the existing Auralis Stitch design language.
- Reworked Taste Onboarding into a visual 3-column experience with generated genre artwork, circular artist avatars, searchable artist and song catalogs, selected-song tray and language cards.
- Added a server-side Spotify Web API proxy for real artist images, track metadata, album artwork and Spotify links.
- Added automatic Deezer artist fallback and Apple iTunes track fallback.
- Added provider genre artwork lookup through Spotify playlist search and Apple iTunes album artwork fallback.
- Added `POST /api/music/genres` for batch genre-image lookup.
- Reworked artist and song steps to preload real provider lists immediately without requiring a first-character search.
- Replaced visible song Open/audio controls with Instagram-style tap-to-play rows.
- Replaced the song Add button with a circular `+` control and selected `✓` state.
- Replaced direct iTunes preview audio with the authorized Apple Music web embed because Apple preview files may be DRM-protected and unsupported by Chromium.
- Tapping a song row opens a compact Apple Music player; Apple requires the Play control for browser autoplay restrictions.
- Verified real Deezer artist images and iTunes track metadata/previews through live API probes.
- Added explicit `SPOTIFY_NOT_CONFIGURED` handling until the user adds Spotify Developer credentials.
- Spotify full-track playback remains restricted by Spotify account/Premium rules; preview audio and Spotify links are supported when available.
- Added the supplied 20 genres, 25 artists, 20 songs and 10 languages to the Phase 2 catalog.
- Added artist, song, genre and language selection, save/reload behavior and completion status.
- Added API tests for default profiles, save/load, completion, duplicates, invalid input and authentication.
- Verified `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, live API probes and browser save/load flow.
- Phase 2 acceptance criteria are verified; Phase 2 is complete.
