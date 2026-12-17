# Almarzoq Academy: mobile app

Expo (SDK 57) + expo-router app for Almarzoq Academy. English and Arabic,
light and dark. The backend is the Next.js web app in `../almarzoq`.

## Setup

```bash
npm install
```

Environment (all `EXPO_PUBLIC_*`, inlined at build time; not secrets):

| Variable | Where | Notes |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `.env.local` for dev, `eas.json` for builds | Required in dev. Release builds fall back to `https://www.almrzoq.academy`. |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` / `_IOS_` / `_ANDROID_` | `.env`, `eas.json` | Leave WEB blank to disable the Google button. See the comments in `.env`. |

## Running on a device

The app uses native modules (Google sign-in, secure store), so it needs a
development build, not Expo Go:

```bash
npx expo run:android      # builds + installs the dev client, starts Metro
```

With the phone on USB, tunnel the backend too (re-run after replugging):

```bash
adb reverse tcp:8081 tcp:8081   # Metro
adb reverse tcp:3000 tcp:3000   # Next.js backend
```

and set `EXPO_PUBLIC_API_URL=http://localhost:3000` in `.env.local`.

Run the backend from the web repo on the branch that has the mobile routes
(`mobile-routes`, until it is merged into main).

## Builds

`eas build --profile development | preview | production`. Preview and
production point at the production backend. For Google sign-in in release
builds, the Android OAuth client must include the Play/upload signing SHA-1.

## Checks

```bash
npx tsc --noEmit
npx expo lint
npx expo export --platform android
```
