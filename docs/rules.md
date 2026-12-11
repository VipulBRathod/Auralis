# Music Soulmate — Engineering Rules

These rules apply to contributors and AI coding assistants working in this repository.

## 1. General development rules
- Read `project-requirements.md`, `Architecture.md`, `phases.md`, `design.md` and `memory.md` before making changes.
- Implement only the current approved phase unless the user explicitly changes scope.
- Inspect the existing code before creating or replacing files.
- Reuse existing components, utilities, naming conventions and dependencies.
- Prefer small, reviewable changes over large rewrites.
- Do not claim a feature works unless it has been implemented and tested.
- Update `memory.md` after each completed task or meaningful change.
- Update phase status only when acceptance criteria are met.

## 2. Technology and library rules

### Preferred stack
- React + Vite for the web client.
- Tailwind CSS for styling.
- Node.js + Express for the API.
- MongoDB + Mongoose for persistence.
- Socket.IO for real-time messaging.
- Fabric.js (or another explicitly approved maintained canvas library) for story editing.
- Zod or Joi for server-side validation.
- Lucide React for icons.

### Dependency rules
- Check whether an existing dependency already solves the problem before adding another.
- Prefer maintained, documented libraries with active security support.
- Avoid abandoned packages, unnecessary UI kits and duplicate state-management libraries.
- Do not install a package merely because an AI suggestion mentions it. Check compatibility and maintenance first.
- Pin or lock dependency versions through the package manager lockfile.
- Never silently replace a core library or framework.

## 3. Code quality
- Use clear, descriptive names.
- Keep components focused and reasonably small.
- Keep business logic out of React presentation components.
- Keep controllers thin; put domain logic in services.
- Avoid duplicated validation and duplicated business rules.
- Use async/await consistently.
- Avoid deeply nested conditionals; extract helpers when useful.
- Add comments for non-obvious decisions, not for self-explanatory code.
- Use environment variables for configuration and secrets.

## 4. Error handling
- Validate all client input on the server.
- Return consistent API errors, for example:
  `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid input" } }`
- Use appropriate HTTP status codes.
- Do not expose stack traces, database errors, secrets or internal paths to clients.
- Log errors on the server with useful context, but never log passwords, tokens, private message contents or other sensitive data.
- Handle loading, empty, success and error states in the UI.
- Provide retry options for recoverable network errors.
- Handle Socket.IO disconnects and reconnection without duplicating messages.
- Use request IDs or correlation IDs where practical.
- Do not swallow errors silently.

## 5. Security and privacy boundaries
- Hash passwords with a suitable password-hashing algorithm. Never store plaintext passwords.
- Authenticate protected HTTP and Socket.IO operations.
- Authorize every resource access; authentication alone is not enough.
- Verify conversation membership before reading or sending messages.
- Verify story ownership before editing or deleting stories.
- Enforce blocks and privacy settings in discovery, requests, chat and stories.
- Rate-limit login, requests, messages and other abuse-prone endpoints.
- Validate and sanitize user-generated content.
- Restrict upload file types and sizes; verify content rather than trusting file extensions.
- Use secure cookies, HTTPS and appropriate CORS/CSRF protections for the chosen auth design.
- Keep API keys and secrets out of source control.
- Provide account deletion and data export paths before public launch.
- Do not infer or store sensitive personal traits from listening data.

## 6. Music and copyright boundaries
- Do not download, scrape, rehost or stream copyrighted music without authorization.
- Use provider-approved APIs, previews, embeds or playback SDKs according to their terms.
- Song metadata availability does not imply playback rights.
- Do not reproduce full copyrighted lyrics unless the provider explicitly authorizes it.
- Store provider IDs and permitted metadata rather than unauthorized audio files.
- Make unavailable tracks and provider errors clear to users.

## 7. AI coding assistant boundaries
AI assistants must:
- Treat repository files and current code as the source of truth.
- Inspect relevant files before editing.
- Ask before destructive changes, major architecture changes or adding paid services.
- Never invent environment variables, API endpoints, schema fields or completed work.
- Never expose secrets or copy them into documentation.
- Never disable authentication, authorization, validation or security checks to make a demo work.
- Never fabricate test results.
- Explain assumptions and list files changed.
- Keep changes within the current phase and user-approved scope.
- Update `memory.md` with verified status only.
- Stop and report blockers rather than silently substituting a different implementation.

AI assistants must not:
- Decide to launch, deploy, publish or spend money without explicit approval.
- Change licensing or privacy policy without approval.
- generate or insert fake user data into production.
- Use music taste to infer sensitive characteristics.
- claim a match score proves personal, romantic or psychological compatibility.

## 8. Testing requirements
- Add unit tests for business logic such as matching scores and request state transitions.
- Add API tests for authentication and authorization boundaries.
- Test duplicate requests, self-requests, blocked users and already-connected users.
- Test conversation membership enforcement.
- Test story upload validation and expiry.
- Test loading, empty and error states in the frontend.
- Run linting, tests and production build before marking a phase complete.

## 9. Definition of done
A task is complete only when:
1. Acceptance criteria are implemented.
2. Validation and error states are handled.
3. Relevant tests pass.
4. No secrets are committed.
5. Documentation and `memory.md` are updated.
6. Remaining limitations are explicitly recorded.
