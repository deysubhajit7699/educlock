# EduClock

Class routine app for BCA 1st Semester (Sections A and B), Dr. B.C. Roy Academy of
Professional Courses. React (Vite), packaged for Android with Capacitor. No backend.

## Run and build

```bash
npm install
npm run dev     # browser preview on http://localhost:5173
npm run apk     # signed APK in release/EduClock-<version>.apk
```

`npm run apk` needs JDK 21 and the Android SDK.

## Developer panel

Settings, then **About the developer**, then **Developer login**. After signing in, Settings also
shows **Developer panel**. From there you can change:

- today's (or any date's) teacher or paper, or cancel a class
- the weekly timetable, class times, teachers, papers, holidays, semester details
- announcements, and the About, Projects and Journey pages

Edits stay on your phone until you press **Publish to all students**. Design, logo and
screenshots still need a new app version.

### One-time: the publishing key

On GitHub, signed in as the owner of the update repo: Settings, Developer settings,
Fine-grained tokens, **Generate new token**.

- Repository access: **Only select repositories**, choose `educlock`
- Permissions: **Contents**, Read and write

Paste it into the panel. It is stored only on that phone and is not in the APK. Anyone holding it
can change that repo, so never share it, and revoke it on GitHub if the phone is lost.

Publishing writes `data.json` to the repo. Apps (2.1.0 or newer) read it when opened, usually
within about 5 minutes, and keep the last copy for offline use. Delete `data.json` to go back to
the built-in data.

To change the phone number or code, run `node scripts/dev-login-hash.mjs <phone> <code>` and paste
the two lines into `src/lib/devAuth.js`. The login is checked on the phone, so it only keeps
students out of the screens; the publishing key is what protects the data.

## Back up the signing key

Copy `android/educlock-release.jks` **and** `android/keystore.properties` somewhere safe.
Without the same key, installed copies of EduClock cannot be updated. Never upload either file.

## One-time setup for updates

The app looks for new versions in the **public** GitHub repo `deysubhajit7699/educlock`.
Create it with a README (a release needs at least one commit). To use another repo, change
`UPDATE_REPO` in `src/config.js` **before** sharing the APK.

## Publish an update

1. Raise `version` in `package.json`, for example `2.0.0` to `2.0.1`.
2. Run `npm run apk`.
3. On GitHub, open the repo, then Releases, then **Draft a new release**.
4. Set the tag to `v2.0.1`, attach `release/EduClock-2.0.1.apk`, and write the release
   notes (the popup shows them).
5. Publish it as a normal release, not a draft or pre-release.

Installed apps then show the update popup. Android may ask the user to allow installs from
EduClock the first time, and Google Play Protect may offer to scan the new APK.

## Where the built-in data lives

| File | What it holds |
| --- | --- |
| `src/data/routine.js` | Periods, timetable, papers, faculty |
| `src/data/holidays.js` | Holiday list (2026 only; add later years in the panel) |
| `src/data/profile.js`, `src/data/projects.js` | Developer page |

Anything published from the panel replaces the matching built-in section.
