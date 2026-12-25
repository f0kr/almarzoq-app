# Almarzoq Academy app: notes for coding agents

Expo SDK 57 + expo-router app for Almarzoq Academy (an online art academy).
It talks to the Next.js web app (sibling repo `../almarzoq`) over its
`/api/mobile/*`, `/api/auth/*` and `/api/profile*` routes with a Bearer JWT.

## Rules
- **Theme:** Atelier tokens live in `src/constants/theme.ts`. Never hardcode a
  colour in a component; add a token (photo/video overlays go in `Overlay`).
- **Fonts:** always `Fonts.*` from the theme. English = Playfair Display +
  Inter; Arabic = Alexandria only (scaled by `fontScale`, 0.88, like the web).
  Text goes through `ThemedText`, inputs through `ThemedTextInput`, so the
  Arabic scale is applied.
- **i18n:** every UI string goes in `src/lib/i18n/dictionaries/en.ts` and
  `ar.ts` (typed against en; reuse the web's wording where a screen exists
  there). Counted phrases are functions using `enPlural`/`arPlural`.
- **Locale is fixed per JS session.** Switching language saves it and reloads
  the app (the layout direction can only flip on reload), so `t`, `Fonts` and
  `locale` are plain module constants.
- **RTL:** use `start`/`end`, `marginStart`/`paddingEnd`, never `left`/`right`.
  Chevrons and arrows use `DirectionalIcon`.
- **Data:** TanStack Query only, via the hooks in `src/lib/queries.ts`. Don't
  fetch in components with `useEffect`.
- **Payments:** none in the app. On iOS paid courses open `ENROLL_CONTACT`
  (Instagram DM, same as the web). On Android, Google Play forbids that, so no
  price, contact button or "how to buy" text: see `SHOWS_PURCHASE_INFO` in
  `src/constants/store-policy.ts`.

## Checks
`npx tsc --noEmit`, `npx expo lint`, and `npx expo export --platform android`.
