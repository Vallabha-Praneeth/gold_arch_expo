# Gold.Arch Suppliers App

Mobile-first construction CRM built with Expo + Supabase. It manages suppliers, projects/BOM, deals, activities, and rich supplier metadata (logos, ratings, notes) with offline cache and EAS builds.

## Features
- Suppliers: categories, filters/sorts, detail with logos/ratings/notes, verified/featured badges.
- Projects & BOM: project detail, BOM items, supplier linking, cost totals.
- Deals & Activities: list + Kanban pipeline, stage updates, activities timeline.
- Offline: 24h cache + local JSON fallback.
- Builds: EAS configs for Android (`com.goldarch.suppliers`), icons/splash included.
- Documentation: Masterplan, migration plan, implementation timeline, path summaries, build/troubleshooting guides, Obsidian vault (`obsidian-vault/`).

## Stack
- React Native (Expo SDK 54, React Native 0.81.x), Expo Router.
- Supabase (Postgres, Storage, Auth-ready), @supabase/supabase-js.
- Tooling: EAS build, eslint, TypeScript types (mostly JS code), @expo/vector-icons.

## Setup
```bash
npm install
```
Environment: create `.env.local` with Supabase creds (anon/service as needed):
```
SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...   # scripts only
```

## Run
```bash
npx expo start          # dev server (Expo Go / emulator)
npx expo start -c       # clear Metro cache
```

## Build (Android APK)
```bash
eas build --platform android --profile preview
```
Latest known good APK: see `PROJECT-STATUS.md`.

## Project Structure (high level)
- `app/` screens (suppliers, projects, deals, activities) via file-based routing.
- `components/` shared UI (CategoryCard, SupplierRow, Rating, SupplierNotes, etc).
- `hooks/` data hooks (suppliers, projects, BOM, deals, activities, updates).
- `lib/supabase.js` client; `scripts/` migration/import helpers.
- `obsidian-vault/` linked documentation and index note.
- `assets/` icons/splash.

## Docs Map
- `masterplan.md`, `implementation-timeline.md`, `migration-plan.md`
- `PATH-A-SUMMARY.md`, `PATH-B-SUMMARY.md`, `PATH-C-SUMMARY.md`
- `ENHANCED-FEATURES-GUIDE.md`, `crm-features.md`, `ui-enhancements.md`
- `ANDROID-BUILD-GUIDE.md`, `CRASH-FIX.md`, `TROUBLESHOOTING.md`
- `supabase-storage-setup.md`, `PROJECT-STATUS.md`

## Testing & Quality
- Smoke tests recommended before release: suppliers (rate/note/logo), project+BOM add/link, deal create → stage change → activity add, offline reload, search/filter/sort.
- `npx expo-doctor` for environment sanity.

## Git Workflow (suggested)
- Branch from `main`; use feature branches (e.g., `feature/auth`).
- Commit with concise messages; avoid committing secrets (`.env*.local` ignored).
- Tag builds in `PROJECT-STATUS.md`; retire old APK links when superseded.

## Notes
- Auth/RLS wiring is planned; storage bucket `supplier-assets` is public for logos.
- Migration scripts exist; do not re-run on production data without backups.
