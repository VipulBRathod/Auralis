# Music Soulmate — Project Requirements

## 1. Product overview
**Music Soulmate** is a music-centred social networking web application. Its core differentiator is helping people discover and connect with others who have similar music tastes.

The product is not intended to be a music-streaming replacement. It focuses on music identity, discovery, social connection, stories and conversations. Any music playback or preview must use an authorized provider and comply with its licensing and API terms.

## 2. Product goal
Help users:
- Express their musical identity.
- Discover people with similar music preferences.
- Send and manage connection requests.
- Communicate with accepted connections.
- Share music-related stories and moments.

## 3. Target users
### Primary audience
Music listeners who want to discover people with similar tastes and build friendships around music.

### Secondary audience
- Fans of particular artists, genres or music languages.
- People who enjoy sharing songs, moods and music-related stories.
- Independent artists may be considered in a later release, but artist distribution tools are not part of the initial scope.

## 4. Core value proposition
**Find people who feel music the way you do.**

Music compatibility is the primary discovery signal. Suggestions should explain why a person is recommended, such as shared artists, genres or languages.

## 5. Core features

### 5.1 Accounts and profiles
- Register, log in and log out.
- Secure password storage and authenticated sessions.
- Profile photo, display name, username and short bio.
- User-controlled privacy and discovery settings.
- Edit profile and music preferences.

### 5.2 Music taste profile
Users can select or maintain:
- Favourite artists.
- Favourite songs.
- Favourite genres.
- Preferred music languages.
- Listening preferences or habits.

Do not infer sensitive personal traits from music preferences.

### 5.3 Music Soulmate Finder
- Compare eligible users' music taste profiles.
- Produce a compatibility score using a documented, explainable scoring method.
- Show shared artists, songs, genres or languages as reasons for a suggestion.
- Allow users to view a suggested profile and send a connection request.
- Exclude the current user, blocked users, users who opted out of discovery, and existing friends or pending requests as appropriate.
- Avoid presenting compatibility as scientific certainty. Label it as an estimate based on selected preferences.

Initial configurable weights:
- Favourite artists: 30%
- Favourite songs: 25%
- Genres: 20%
- Music languages: 15%
- Listening preferences: 10%

Weights must total 100%. Similarity values must be normalized to a 0–1 range. The algorithm should be testable and versioned.

### 5.4 Friends and requests
- View incoming requests.
- Accept or decline incoming requests.
- Cancel outgoing requests.
- View accepted friends.
- Remove a friend.
- Block and unblock users.
- Prevent duplicate, self-directed or invalid requests.

### 5.5 Messaging
- One-to-one conversations between permitted users.
- Send and receive text messages in real time.
- Persist messages in the database.
- Conversation history and pagination.
- Typing indicators, online status and read receipts can be added after secure basic messaging works.
- Later enhancement: share song metadata and story links in chats.

### 5.6 Music stories
- Upload an image background (video support can follow later).
- Add editable text.
- Change font family, size, colour and alignment.
- Position text on the story canvas.
- Apply image filters.
- Attach authorized song metadata or an authorized preview/player.
- Preview before publishing.
- View stories from eligible users.
- Optional 24-hour expiry, implemented consistently in both queries and cleanup.

### 5.7 Notifications
- Friend request received.
- Friend request accepted.
- New message.
- Story-related notifications if introduced.
- Users can mark notifications as read.

## 6. MVP scope
Build in this order:
1. Authentication and profile.
2. Music taste profile.
3. Music Soulmate matching and suggestions.
4. Friend requests and friends list.
5. Basic one-to-one chat.
6. Music story creation and feed.
7. Notifications and polish.

## 7. Out of scope for initial MVP
- Building a complete music streaming service.
- Uploading or distributing copyrighted full-length tracks.
- Public group chat or large community servers.
- Video stories and live streaming.
- AI-generated music or lyrics.
- Payments, subscriptions and advertising.
- Native iOS/Android applications.
- Microservices or Kubernetes.

## 8. Product success measures
Track:
- Percentage of users who complete a music profile.
- Number of soulmate profiles viewed per active user.
- Suggestion-to-request conversion rate.
- Request acceptance rate.
- Weekly active users and returning users.
- Conversations started after a connection.
- Stories created and viewed.
- Report/block rates and moderation response time.

## 9. Product principles
- Music compatibility is the central differentiator.
- Make recommendations explainable.
- Privacy and user control are defaults, not add-ons.
- Never imply that a match score guarantees friendship or personal compatibility.
- Do not use music preferences to infer sensitive attributes.
- Do not store or serve copyrighted music without authorization.
