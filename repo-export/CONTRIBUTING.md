# Contributing Guide

## Workflow
- Branch from `main` using descriptive names: `feature/<topic>`, `fix/<bug>`, `chore/<task>`.
- Keep commits small and focused; use present-tense messages.
- Open PRs against `main`; include a short summary, testing steps, and screenshots for UI changes.

## Setup
```bash
npm install
npx expo start   # run app
npx expo-doctor  # sanity check
```

Environment: add `.env.local` with Supabase creds:
```
SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...   # scripts only
```

## Before You Commit
- Run lint/tests if added; at minimum ensure the app boots and key flows work:
  - Suppliers list/detail (rate/note/logo)
  - Project create + BOM add + supplier link
  - Deal create → stage change → activity add
  - Offline reload, search/filter/sort
- Do not commit secrets or `.env*.local` files (already ignored).

## Builds
- Android APK: `eas build --platform android --profile preview`
- Record build IDs and status in `PROJECT-STATUS.md`; retire old APK links.

## Docs
- Update relevant docs when you change scope/flows:
  - `PROJECT-STATUS.md`, path summaries, or `andy_project.md`
  - Add notes in `obsidian-vault/00-Index.md` if new docs are created

## Code Style
- Mostly JavaScript with Expo Router; TypeScript types available for new code.
- Use existing patterns in hooks/components; prefer reusable components.
- Keep comments minimal and meaningful; avoid logging in production paths.
