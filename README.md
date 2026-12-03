# GYP Developer App

Mini prototype of the developer-facing side of GetYourProject. A developer signs up, creates a profile, browses project opportunities and applies to them.

| | |
|---|---|
| **APK download** | [ADD APK LINK] |
| **Test login** | Sign-up works from the Register screen. Or use: [ADD TEST EMAIL] / [ADD TEST PASSWORD] |
| **Demo video** | Short 47-second walkthrough: [docs/demo.mp4](docs/demo.mp4). The full 3-5 minute video: [ADD VIDEO LINK] |
| **Platform** | Android (APK). iOS was not built or tested. |

<p>
  <img src="docs/screenshots/projects.jpg" width="220" alt="Projects">
  <img src="docs/screenshots/applications.jpg" width="220" alt="Applications">
  <img src="docs/screenshots/profile.jpg" width="220" alt="Profile">
</p>

## Features
- Register, log in and log out with email and password. The session survives an app restart.
- Dashboard: project cards (title, key skills, budget, duration) loaded from Firestore. 8 seeded projects.
- Project details: description, required skills, budget, duration.
- Apply: each application is stored in Firestore, linked to the user and the project. Applied projects are marked, and the **Applications** tab lists only those.
- Profile: name, skills, experience, contact. Create, edit, and it loads again on the next login.
- Extras: search by title or skill, loading / empty / error states with retry, pull to refresh.

## Tech stack and why
| Choice | Why |
|---|---|
| React Native (Expo, TypeScript) | I know React, and Expo's EAS Build makes an APK in the cloud without Android Studio. |
| Firebase Authentication | Email/password with a persisted session, no server to run. |
| Cloud Firestore | Hosted database with server-enforced security rules. I have used Firebase before, which kept the 3-day timeline realistic. |
| React Navigation | A small native stack is enough for 5 screens. |

I considered Supabase (PostgreSQL). The data is relational, so SQL would also fit well, but I chose the tool I could deliver reliably in the time.

## Project structure
```
App.tsx                  navigation; shows auth screens or app screens
src/screens/             Login, Register, Projects, ProjectDetails, Profile
src/components/          shared UI (Button, Field, chips, badge, avatar), AuthForm
src/services/            firebase.ts (init), data.ts (all Firestore calls), errors.ts
src/context/             AuthContext (current user)
firestore.rules          security rules
scripts/seed.js          seeds the 8 projects
docs/ARCHITECTURE.md     architecture and decisions note
```

## Setup and run
1. Install Node.js LTS, then run `npm install`.
2. Create a Firebase project. Enable **Authentication > Email/Password** and create a **Firestore** database (production mode).
3. Add a **Web app** in Project settings and paste its config into `src/firebaseConfig.ts`.
4. In **Firestore > Rules**, paste the contents of `firestore.rules` and publish.
5. Seed the projects: Project settings > Service accounts > Generate new private key. Save it in the project root as `serviceAccountKey.json`, then run `node scripts/seed.js`. This file is git-ignored. **Never commit it.**
6. Run `npx expo start` and open the app in Expo Go (or install the APK).

## Build the APK
```
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```
EAS prints a download link when the build finishes. The APK talks to the hosted Firebase backend, so nothing needs to run locally.

## Assumptions
- A saved profile is required before applying (also enforced by the security rules).
- Projects are managed by an admin through the seed script. The app can only read them.
- A user can apply to a project once. Applications cannot be withdrawn.
- Budget and duration are plain text (for example "₹25,000" and "6 weeks") because they are only displayed.
- The seeded projects are dummy data.

## Known limitations
- No password reset or email verification.
- No pagination. All projects load at once, and search runs on the device.
- No offline mode. Reads come from the server, and a write that times out may still sync later, so refresh to confirm.
- Security rules were checked by hand in the app but have no automated tests. I could not run the Firebase emulator in my environment.
- Tested on one Android phone. No iOS build.
- The Firebase web API key is in the app, as normal for Firebase. It is not restricted to the app yet.

## AI tools used
- **Claude (Anthropic)** helped me plan the work and generated the first version of the app code, the Firestore rules, the seed script and a draft of this documentation. It also did the later UI redesign (tabs, cards, profile layout).
- **Design guidance:** I had Claude apply ideas from two open-source design skills, [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) and [unslop](https://github.com/heydamir/unslop) (by Damir Sokolovsky, CC BY 4.0). They were used as guidance for the UI, not installed as app dependencies.

What I did myself:
- Created the Firebase project, enabled Authentication and Firestore, pasted the config and published the security rules.
- Ran the seed script, ran the app on my phone and tested register, login, restart, profile, apply and logout.
- Built the APK with EAS and tested it on my phone.
- Set up the GitHub repository and committed the changes.
- [ADD: anything else you personally wrote, changed or fixed, in your own words]

I am responsible for all the code in this repository and can explain and change it.

## Architecture and decisions
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (one page): app structure, data model, data flow, authentication and access, what I chose not to build, and the next-cycle list.
