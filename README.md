# GYP Developer App

A mobile app where developers register, create a profile, browse projects and apply to them.

## Tech stack and why
- **React Native (Expo) + TypeScript**: I know some React, and EAS can build an APK in the cloud.
- **Firebase Authentication + Firestore**: I have used Firebase before; it provides auth, a database and server-enforced security rules.
- **React Navigation**: a simple native stack for a small number of screens.

## Features
- Register, log in, log out; session persists after restart
- Project list, details, apply, applied status
- Create and edit profile
- Optional: search by title or skill, "My applications" filter
- Loading, empty, error and retry states

## Setup
1. Install Node.js LTS, then run `npm install`.
2. Create a Firebase project. Enable **Authentication > Email/Password** and create a **Firestore** database in production mode.
3. Add a **Web app** in Project settings and paste its config into `src/firebaseConfig.ts`.
4. In **Firestore > Rules**, paste the contents of `firestore.rules` and publish.
5. Seed 8 projects: Project settings > Service accounts > Generate new private key. Save it in the project root as `serviceAccountKey.json`, then run `node scripts/seed.js`.
   **Never commit or share this key.** It is listed in `.gitignore`.
6. Run `npx expo start` and open the app in Expo Go (the Expo Go version must support the project's Expo SDK).

## Build the APK
    npx eas-cli@latest login
    npx eas-cli@latest build --platform android --profile preview

Reviewers can create their own account from the Register screen.

## Assumptions
- A saved profile is required before applying.
- Projects are managed by an admin (seed script); the app can only read them.
- Each user can apply to a project once; applications cannot be withdrawn.

## Known limitations
- No password reset or email verification.
- No pagination; all projects load at once and search runs on the device.
- No offline mode. If a write times out, it may still sync later, so refresh to check.
- Android is the target; iOS has not been tested.

## AI tools used
Claude generated the initial app code, Firestore rules, seed script and documentation drafts.
<!-- Add what you tested, changed and fixed yourself, and any other AI tools you used. -->
