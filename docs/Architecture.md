# Music Soulmate — Architecture

## 1. Architecture decision

Use a **modular monolith** for the first release:

- One React web client.
- One Node.js/Express API server.
- One MongoDB database.
- Socket.IO hosted with the backend for real-time chat.
- External media storage and an authorized music metadata/playback provider.

Keep modules separated in code, but do not split them into microservices until scale or operational needs justify it.

## 2. High-level architecture

```mermaid
flowchart TD
    Browser[React + Tailwind Web Client]
    REST[REST API - Express]
    WS[Socket.IO Gateway]
    Auth[Authentication and Authorization]
    Users[Users and Music Profiles]
    Match[Music Soulmate Matching]
    Friends[Friendships and Requests]
    Stories[Stories and Media Metadata]
    Chat[Conversations and Messages]
    Notify[Notifications]
    DB[(MongoDB)]
    Media[Cloudinary or equivalent media storage]
    Music[Authorized Music Metadata / Playback API]

    Browser --> REST
    Browser <--> WS
    REST --> Auth
    WS --> Auth
    Auth --> Users
    Auth --> Match
    Auth --> Friends
    Auth --> Stories
    Auth --> Chat
    Auth --> Notify
    Users --> DB
    Match --> DB
    Friends --> DB
    Stories --> DB
    Chat --> DB
    Notify --> DB
    Stories --> Media
    Users --> Music
```

## 3. Application flow

### 3.1 New user

1. User registers and verifies their account if email verification is enabled.
2. User completes their profile.
3. User selects favourite artists, songs, genres and languages.
4. The application stores the music taste profile.
5. User chooses whether to appear in discovery.
6. The matching service generates eligible suggestions.

### 3.2 Soulmate discovery

1. Client requests `GET /api/matches/suggestions`.
2. API authenticates the user.
3. Matching service loads the user's music profile and eligible candidate profiles.
4. Service excludes blocked users, self, opted-out users, friends and pending requests.
5. Service calculates and ranks similarity scores.
6. API returns a paginated list with score explanations.
7. User can view a profile or send a friend request.

### 3.3 Friend request

1. User A sends a request to User B.
2. API validates both users and checks blocks, existing friendship and duplicate requests.
3. Request is saved as pending.
4. Notification is created for User B.
5. User B accepts or declines.
6. On acceptance, create a friendship record and update request status atomically where possible.

### 3.4 Messaging

1. Authenticated user opens or creates a conversation with an accepted friend.
2. Client connects to Socket.IO with a valid access token.
3. Server verifies conversation membership for every event.
4. Server validates and persists a message.
5. Server emits the persisted message to authorized conversation participants.
6. Client reconciles optimistic UI with the server-confirmed message.

### 3.5 Story publishing

1. User selects an image.
2. Client editor stores text layers, positions, font settings and filter settings.
3. Image is uploaded to media storage using a secure server-issued upload flow.
4. Story metadata and media URL are saved in MongoDB.
5. Story feed returns unexpired stories from eligible users.
6. Expiry is enforced in queries; a TTL index may clean up expired documents.

## 4. Frontend structure

```text
music-soulmate/
├── client/
│   ├── public/
│   └── src/
│       ├── app/
│       │   ├── App.jsx
│       │   ├── router.jsx
│       │   └── providers/
│       ├── components/
│       │   ├── layout/
│       │   ├── common/
│       │   └── feedback/
│       ├── features/
│       │   ├── auth/
│       │   ├── profile/
│       │   ├── music-profile/
│       │   ├── soulmate/
│       │   ├── friendships/
│       │   ├── stories/
│       │   ├── messaging/
│       │   └── notifications/
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       ├── utils/
│       ├── styles/
│       └── main.jsx
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── musicProfiles/
│   │   │   ├── matching/
│   │   │   ├── friendships/
│   │   │   ├── stories/
│   │   │   ├── conversations/
│   │   │   ├── messages/
│   │   │   └── notifications/
│   │   ├── sockets/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│
├── docs/
│   ├── project-requirements.md
│   ├── Architecture.md
│   ├── rules.md
│   ├── phases.md
│   ├── design.md
│   └── memory.md
├── .env.example
├── .gitignore
└── README.md
```

## 5. Backend module convention

Each backend module should contain only the files it needs, following a consistent pattern:

```text
matching/
├── matching.routes.js
├── matching.controller.js
├── matching.service.js
├── matching.validation.js
└── matching.test.js
```

Models may live in a shared `models/` directory if that makes references and indexes easier to manage. Choose one convention and use it consistently.

## 6. MongoDB collections

| Collection       | Purpose                                                     |
| ---------------- | ----------------------------------------------------------- |
| `users`          | Account, username, profile and privacy settings             |
| `musicProfiles`  | Favourite artists, songs, genres, languages and preferences |
| `friendRequests` | Sender, receiver, status and timestamps                     |
| `friendships`    | Accepted user-to-user relationships                         |
| `blocks`         | Block relationships                                         |
| `stories`        | Media URL, text layers, song metadata and expiry            |
| `conversations`  | Participants and conversation metadata                      |
| `messages`       | Conversation ID, sender, type, content and timestamps       |
| `notifications`  | Recipient, type, reference and read status                  |

Use MongoDB ObjectIds for references. Add indexes for common lookup paths, unique usernames/emails, conversation message pagination, request status and story expiry. Define unique constraints to prevent duplicate friendships and duplicate pending requests where feasible.

### 6.1 Music metadata integration

The server proxies music search through `GET /api/music/search`.

- Spotify Web API is the preferred provider.
- Spotify credentials are read from `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`.
- The credentials must remain in `project/.env`, not source control.
- Spotify's app-owner account requires an active Premium subscription for the current Developer API mode.
- If Spotify is unavailable or not configured:
  - Artist search falls back to Deezer public API.
  - Track search falls back to Apple iTunes Search API.
- Deezer artist search returns real artist photos and artist links.
- iTunes track search returns real track metadata, album artwork, Apple Music links and preview URLs.
- Genre image lookup uses Spotify playlist artwork when available and Apple iTunes album artwork as the no-Premium fallback.
- `POST /api/music/genres` accepts up to 20 genre names and returns provider artwork for each genre.
- Full-track playback is not supplied by these APIs; users open the provider link for full playback.

Spotify Developer setup:

1. Open the Spotify Developer Dashboard.
2. Create a free app.
3. Copy the app's Client ID and Client Secret.
4. Add both values to `project/.env`.
5. Restart `npm run dev`.

No Spotify credentials are required for the automatic Deezer/iTunes fallback.

### 6.2 Music profile matching input

The authenticated `GET /api/music-profile` and `PUT /api/music-profile` endpoints use the following document structure:

```json
{
  "favoriteArtists": ["Arctic Monkeys", "Tame Impala"],
  "favoriteSongs": [
    {
      "title": "505",
      "artist": "Arctic Monkeys"
    }
  ],
  "genres": ["Indie Rock"],
  "languages": ["English"],
  "completionState": "complete",
  "completedAt": "2026-12-23T00:00:00.000Z"
}
```

- `favoriteArtists`, `genres` and `languages` are arrays of display-name strings.
- `favoriteSongs` is an array of `{ title, artist }` objects.
- Each category accepts at most 20 entries.
- Entries are trimmed and duplicate entries are rejected case-insensitively.
- `completionState` is `complete` only when the profile contains at least 3 genres, 2 artists, 2 songs and 2 languages.
- `completedAt` is set when the profile first becomes complete and cleared when it becomes incomplete.
- The server owns normalization and validation; the client must not be trusted to provide canonical matching data.

## 7. Technology stack

### Frontend

- React with Vite.
- React Router.
- Tailwind CSS.
- A consistent icon library such as Lucide.
- Fabric.js or another maintained canvas editor for draggable story elements.
- A query/cache library may be added when API state becomes complex.

### Backend

- Node.js LTS.
- Express.js.
- Mongoose.
- Socket.IO.
- Zod or Joi for request validation.
- Argon2id or bcrypt for password hashing.
- A maintained JWT/session strategy with secure cookie handling.

### Infrastructure

- MongoDB Atlas or managed MongoDB.
- Cloudinary or equivalent object/media storage.
- Vercel for frontend hosting.
- Render, Railway or another suitable Node hosting provider.
- GitHub for source control and CI.

### Integrations

- Authorized music provider for catalog metadata and permitted playback/preview.
- Email provider for verification and password reset, if needed.

## 8. API route groups

```text
/api/auth
/api/users
/api/music-profile
/api/matches
/api/friends
/api/stories
/api/conversations
/api/messages
/api/notifications
```

Use versioning (for example `/api/v1`) before the API is exposed to external clients.

## 9. Realtime event groups

- `message:send`
- `message:new`
- `message:read`
- `typing:start`
- `typing:stop`
- `presence:update`

Authenticate the socket connection and authorize every conversation event. Never trust a client-supplied sender ID.

## 10. Architectural boundaries

- The matching service must not own authentication or friendship persistence.
- The story service stores story metadata, not raw media binaries.
- The messaging service must authorize conversation membership before reads or writes.
- External music provider credentials must remain server-side.
- The client must not connect directly to MongoDB.
- AI or recommendation components may propose ranked results but must not bypass privacy, block, moderation or authorization rules.
