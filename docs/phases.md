# Music Soulmate — Development Phases

## Status legend

- `Not started` — no implementation verified.
- `In progress` — work has begun but acceptance criteria are incomplete.
- `Blocked` — cannot proceed until a dependency or decision is resolved.
- `Complete` — acceptance criteria implemented and tests pass.

All phases start as **Not started** until verified in the repository.

## Phase 0 — Repository and project foundation

**Status:** Complete

Tasks:

- Create client and server applications.
- Configure environment variables and `.gitignore`.
- Add linting, formatting and test commands.
- Add health-check endpoint.
- Configure MongoDB connection.
- Add base application layout and routing.

Acceptance criteria:

- Client starts locally.
- Server starts locally.
- Server connects to development database.
- Health endpoint responds.
- No secrets are committed.

## Phase 1 — Authentication and user profiles

**Status:** Complete

Tasks:

- Registration and login.
- Password hashing.
- Authentication/session handling.
- Logout.
- User profile creation and editing.
- Username uniqueness.
- Basic account privacy and discovery preferences.

Acceptance criteria:

- Valid user can register and log in.
- Invalid credentials are rejected safely.
- Protected routes require authentication.
- User can view and edit their own profile.
- Tests cover core auth and authorization flows.

## Phase 2 — Music taste profile

**Status:** Complete

Tasks:

- Select favourite artists.
- Select favourite songs.
- Select genres and music languages.
- Edit and save preferences.
- Add profile completion state.

Acceptance criteria:

- Music preferences persist.
- User can update preferences.
- Invalid or duplicate entries are handled.
- Matching input data has a documented structure.

## Phase 3 — Music Soulmate Finder

**Status:** Not started

Tasks:

- Implement versioned weighted similarity algorithm.
- Generate eligible user suggestions.
- Return compatibility score and explanation.
- Add pagination.
- Exclude self, blocked, opted-out and already-connected/pending users.

Acceptance criteria:

- Scores are deterministic for fixed input.
- Weights total 100%.
- Scores are bounded from 0 to 100.
- Suggestions respect privacy and blocks.
- Unit tests cover exact matches, no matches, missing preferences and edge cases.

## Phase 4 — Friends and connection requests

**Status:** Not started

Tasks:

- Send request.
- Incoming and outgoing request lists.
- Accept, decline and cancel.
- Friends list.
- Remove friend.
- Block and unblock.
- Notifications for request events.

Acceptance criteria:

- No self-requests or duplicate pending requests.
- Invalid state transitions are rejected.
- Accepted friendship is represented consistently.
- Blocked users cannot send requests or interact where prohibited.

## Phase 5 — Messaging

**Status:** Not started

Tasks:

- Create or retrieve one-to-one conversation.
- Message history with pagination.
- Real-time send and receive with Socket.IO.
- Persist messages.
- Typing indicators and read receipts (after core messaging).
- Reconnection and duplicate-delivery handling.

Acceptance criteria:

- Only conversation participants can read or send.
- Messages persist across reloads.
- Socket authentication and authorization are enforced.
- Network errors and reconnects are handled.
- Tests cover unauthorized access.

## Phase 6 — Music story creator

**Status:** Not started

Tasks:

- Image upload and preview.
- Story canvas.
- Text layers, fonts, colours, size and positioning.
- Image filters.
- Music metadata/sticker integration using authorized provider.
- Publish and story feed.
- Expiry policy.

Acceptance criteria:

- Valid image uploads work.
- Text design is persisted and rendered consistently.
- Unauthorized media types and oversized files are rejected.
- Only eligible users can view a story.
- Expired stories are not returned by feed APIs.

## Phase 7 — Notifications and product polish

**Status:** Not started

Tasks:

- Notification centre.
- Unread counts.
- Mark as read.
- Empty, loading and error states.
- Responsive design and accessibility.
- Moderation/reporting flows.
- Performance and security review.

Acceptance criteria:

- Notifications are generated only for valid events.
- Users can access only their own notifications.
- Key flows work on mobile and desktop layouts.
- Critical security tests pass.

## Phase 8 — Deployment and launch readiness

**Status:** Not started

Tasks:

- Production environment configuration.
- CI checks.
- Database indexes and backups.
- Logging and monitoring.
- Rate limiting and abuse controls.
- Privacy policy, terms and music-provider compliance review.
- Production deployment.

Acceptance criteria:

- Production secrets are configured outside source control.
- Build and test pipeline passes.
- Backup and recovery process is documented.
- Security and licensing checks are completed.
- Rollback procedure is documented.

## Current execution rule

Work on one phase at a time. Do not mark a phase complete based only on code generation; verify the running application and relevant tests first.
