# Architecture and decisions

## App structure
`App.tsx` wraps everything in `AuthProvider`. It listens to Firebase auth state and shows either the auth screens (Login, Register) or the app screens (Projects, ProjectDetails, Profile). Screens never call Firestore directly. They call functions in `src/services/data.ts`, so changing the backend touches one file.

## Data model (Firestore)
| Collection | Document ID | Fields |
|---|---|---|
| `profiles` | user ID | name, skills[], experience, contact |
| `projects` | readable slug | title, description, skills[], budget, duration |
| `applications` | `userId_projectId` | userId, projectId, createdAt (server time) |

## Data flow (screen to backend and back)
Example, applying: the button calls `applyToProject()`, which writes `applications/{uid}_{projectId}`. Firestore checks the security rules, then stores it. The screen then marks the project as applied. On the list screen, `getAppliedIds()` queries applications where `userId` equals the current user, so the Applied labels come from the database, not from memory. Reads use `getDocsFromServer` with a 12-second timeout, so a network problem shows an error and a Retry button instead of a wrong empty list.

## Authentication and data access
- Firebase email and password. The session is stored with AsyncStorage, so it survives a restart.
- `profiles`: only the owner can read or write, and fields and sizes are validated.
- `projects`: signed-in users can read. Nobody can write from the app.
- `applications`: users read only their own. A create must use the user's own ID, an existing project and a saved profile. The document ID is fixed to `userId_projectId`, so a second application to the same project is rejected by the server. Updates and deletes are blocked.
- The admin service key is used only by the seed script on my computer. It is git-ignored and never in the app.

## What I chose not to build
Password reset, email verification, pagination, offline support, withdrawing an application, an admin panel, push notifications, iOS, and automated tests. I kept a smaller scope that works end to end.

## Next cycle (priority order)
Before real users arrive:
1. **Password reset and email verification.** Users must be able to recover accounts, and fake sign-ups need limiting.
2. **Automated tests for the security rules** (Firebase emulator). Rules protect user data, and a small edit could silently open it.
3. **Firebase App Check and API key restrictions.** The app key is public, so this limits abuse and cost.
4. **Crash reporting** (Crashlytics). I only tested on one phone, and I need to see failures on other devices.

After that:
5. **Application status** (pending, accepted, rejected) and notifications, so applicants get feedback.
6. **Pagination and server-side search.** The project list will outgrow loading everything on the phone.
7. **Withdraw an application and edit a profile with validation** (phone and email format).
8. **Production and test Firebase projects.** Dummy and real data should not share one database.
9. **Play Store release** with a proper signed build and privacy policy.
