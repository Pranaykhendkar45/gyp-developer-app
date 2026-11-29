# Architecture note

## Flow
Screens (`src/screens`) > data functions (`src/services/data.ts`) > Firebase Auth and Firestore.
`AuthContext` listens to the auth state and switches between the auth and app screens.

## Data model
| Collection | Document ID | Fields |
|---|---|---|
| profiles | user ID | name, skills[], experience, contact |
| projects | readable slug | title, description, skills[], budget, duration |
| applications | userId_projectId | userId, projectId, createdAt |

## Access control (firestore.rules)
- Profiles: only the owner can read or write; fields are validated.
- Projects: signed-in users can read; client writes are blocked.
- Applications: users read only their own. Creation requires their own user ID, an existing project and a saved profile. Updates and deletes are blocked.

## Key decisions
- The deterministic application ID prevents duplicate applications on the server, not only in the UI.
- Reads come from the server, so network failures show an error instead of a misleading empty list.
- The Firebase web config is shipped in the app; access is enforced by Auth and rules. The admin key is never in the app.

## Next cycle (priority order)
1. Password reset and email verification: users must be able to recover accounts.
2. Automated tests for security rules: protects user data from regressions.
3. Application status (pending, accepted, rejected): gives applicants feedback.
4. Pagination and server-side filtering: needed as the project count grows.
5. Crash reporting: helps find device-specific problems.
