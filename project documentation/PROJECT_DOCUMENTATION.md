# Gold.Arch Suppliers App - Project Documentation

## Table of Contents
1. Executive Overview
2. Product Scope and Capabilities
3. Technical Stack
4. Project Structure (high level)
5. App Routing and Navigation
6. Data Architecture
7. Domain Hooks (Data Layer)
8. Offline and Caching
9. Configuration and Environment
10. Scripts and Migrations
11. Build and Deploy
12. Testing and Quality
13. Documentation Map
13.1 Branding and Visual Assets
14. Current Risks and Gaps
15. Suggested Next Steps
16. Operational Notes
17. Release Checklist

## 1. Executive Overview
Gold.Arch Suppliers App is a mobile-first construction CRM built with Expo Router and Supabase. The app manages suppliers, projects and BOMs, deals, activities, tasks, quotes, documents, and rich supplier metadata (logos, ratings, notes). It supports offline caching and Android APK builds via EAS.

This documentation is a consolidated, developer-oriented guide built from the current codebase and existing project docs.

## 2. Product Scope and Capabilities
### Core domains
- Suppliers: categories, filtering/sorting, details, logos, ratings, notes, verified/featured badges.
- Projects and BOM: project tracking, BOM line items, supplier linking, cost totals.
- Deals and CRM: pipeline stages, deal detail, activities timeline.
- Tasks and reminders: assignable tasks, due dates, reminders.
- Quotes: quotes tied to deals and suppliers.
- Documents: supplier and project files.
- Notifications: in-app activity and reminders.
- Offline support: cached data with fallback.

### User experience highlights
- Category-first navigation from the dashboard.
- File-based routing via Expo Router.
- Theme system with light/dark support.

## 3. Technical Stack
- React Native (Expo SDK 54, React Native 0.81.x)
- Expo Router for file-based navigation
- Supabase for Postgres, Storage, and Auth-ready patterns
- Async storage and secure storage for session and cache
- EAS for Android builds
- ESLint and TypeScript (JS-first codebase with typed utilities)

## 4. Project Structure (high-level)
- `app/` screens (file-based routing)
- `components/` shared UI
- `hooks/` domain data hooks
- `lib/` integration clients (Supabase)
- `scripts/` migration and data utilities
- `assets/` app icons and splash
- `.expo/` local Expo state (do not commit)
- `data/` seed or export data
- `obsidian-vault/` extended documentation vault
- Root docs: masterplan, implementation timeline, migration plan, path summaries, build guides

## 5. App Routing and Navigation
Routing is provided by Expo Router. Key entry points:
- `app/_layout.js`: global layout, onboarding gate, theme provider, and stack config.
- `app/index.js`: category dashboard, quick navigation to major modules.

Major feature screens include:
- `app/category/[category].js`: category list and supplier list
- `app/supplier/[id].js`: supplier detail
- `app/projects.js`, `app/project/[id].js`: project overview and detail
- `app/inventory.js`, `app/inventory/[id].js`: inventory views
- `app/deals.js`, `app/deal/[id].js`: deal pipeline and detail
- `app/quotes.js`, `app/quote/[id].js`: quotes
- `app/tasks.js`: tasks
- `app/documents.js`: documents
- `app/notifications.js`: notifications
- `app/settings.js`: app configuration

## 6. Data Architecture
### Data flow (high level)
1. Screen requests data via domain hook.
2. Hook fetches from Supabase and caches locally.
3. UI renders cached data immediately and updates on refresh.
4. Offline mode serves cached data with user feedback.

### Supabase client
- `lib/supabase.js` configures a client with platform-specific storage.
  - Web uses `localStorage`.
  - Native uses `expo-secure-store`.

### Database schema
Two SQL files exist; `supabase-schema-fixed.sql` is the corrected order and includes RLS scaffolding:
- Users and profiles
- Categories, suppliers, ratings
- Projects, BOM, project files, project access
- Deals, activities, tasks, notes, quotes
- Email templates, import batches

### Storage
- Supplier logos are stored in Supabase Storage (public bucket). See `supabase-storage-setup.md`.

## 7. Domain Hooks (Data Layer)
Hooks encapsulate fetch, cache, and state for each domain:
- Suppliers: `hooks/useSuppliers.js`, `hooks/useSuppliers.supabase.js`
- Projects, BOM, inventory, deals, quotes, tasks, reminders, notifications
- Auth context: `hooks/useAuth.js`
- Theme: `hooks/useTheme.js`

## 8. Offline and Caching
- Hooks generally cache data for offline usage and handle refresh/retry.
- Async storage and device storage provide persistence across sessions.

## 9. Configuration and Environment
### Required environment variables
Provide in `.env.local`:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_KEY` (scripts only)

### Local configuration notes
- `.env.local` is expected for scripts and dev; do not commit.
- `EXPO_PUBLIC_*` variables are embedded into the Expo build.

### Build config
- `app.json`: Expo config, icons, plugins, deep link scheme.
- `eas.json`: EAS build profiles for development, preview (APK), production.
- `vercel.json`: web routing for a static build.
- `.expo/`: local Expo dev server state; excluded from git and not shared.

## 10. Scripts and Migrations
- `scripts/run-migration.js`: runs category + supplier migrations
- Other migration helpers: `scripts/migrate-*.js`, `scripts/remove-duplicates.js`

Typical migration flow:
1. Run `supabase-schema-fixed.sql` in Supabase SQL editor.
2. Run `node scripts/run-migration.js`.
3. Verify data in Supabase dashboard.

## 11. Build and Deploy
### Local dev
- `npm install`
- `npx expo start`

### Android APK
- `eas build --platform android --profile preview`

### Web
- `npx expo start --web`
- Production deploy uses `dist/` output; `vercel.json` routes to `index.html`.
- `dist/` is generated; do not edit by hand.

## 12. Testing and Quality
- No automated tests in repo. Manual smoke testing is recommended.
- Recommended smoke tests: supplier detail (logo/notes/ratings), project + BOM creation, deal stage change, offline reload, search/filter/sort.
- `npx expo-doctor` for environment sanity checks.

## 13. Documentation Map
Primary docs live in root and `obsidian-vault/`. Key entry points:
- `README.md` (quick start)
- `masterplan.md`, `implementation-timeline.md`, `migration-plan.md`
- `PATH-A-SUMMARY.md`, `PATH-B-SUMMARY.md`, `PATH-C-SUMMARY.md`
- `ANDROID-BUILD-GUIDE.md`, `CRASH-FIX.md`, `TROUBLESHOOTING.md`
- `supabase-storage-setup.md`, `PROJECT-STATUS.md`

## 13.1 Branding and Visual Assets
PNG assets are used for app icons, splash screens, and web favicon. Sizes shown are pixels (width x height):
- `assets/images/goldarch-icon.png` (1024x1024) - primary app icon (iOS and base)
- `assets/images/goldarch-android-foreground.png` (1024x1024) - Android adaptive foreground
- `assets/images/goldarch-splash.png` (1024x1024) - splash image
- `assets/images/icon.png` (1024x1024) - Expo default icon (not referenced in `app.json`)
- `assets/images/splash-icon.png` (1024x1024) - splash helper (not referenced in `app.json`)
- `assets/images/favicon.png` (48x48) - web favicon
- `assets/images/android-icon-background.png` (512x512) - Android adaptive background (not referenced in `app.json`)
- `assets/images/android-icon-foreground.png` (512x512) - Android adaptive foreground (not referenced in `app.json`)
- `assets/images/android-icon-monochrome.png` (432x432) - Android monochrome icon (not referenced in `app.json`)
- `assets/images/react-logo.png` (100x100), `assets/images/react-logo@2x.png` (200x200), `assets/images/react-logo@3x.png` (300x300), `assets/images/partial-react-logo.png` (518x316) - Expo/React placeholders
- `images/Untitled design.png` (1024x1024) - design export; not referenced in app config

### Asset-to-Config Mapping
- `app.json` -> `expo.icon`: `assets/images/goldarch-icon.png`
- `app.json` -> `expo.ios.icon`: `assets/images/goldarch-icon.png`
- `app.json` -> `expo.android.adaptiveIcon.foregroundImage`: `assets/images/goldarch-android-foreground.png`
- `app.json` -> `expo.web.favicon`: `assets/images/goldarch-icon.png`
- `app.json` -> `plugins[expo-splash-screen].image`: `assets/images/goldarch-splash.png`

### Non-PNG Asset References
- No non-PNG asset references found in `app.json`.

### Cleanup Candidates (Not Referenced in `app.json`)
- `assets/images/icon.png`
- `assets/images/splash-icon.png`
- `assets/images/android-icon-background.png`
- `assets/images/android-icon-foreground.png`
- `assets/images/android-icon-monochrome.png`
- `assets/images/react-logo.png`
- `assets/images/react-logo@2x.png`
- `assets/images/react-logo@3x.png`
- `assets/images/partial-react-logo.png`
- `images/Untitled design.png`

## 14. Current Risks and Gaps
- Auth/RLS is not fully enforced in app flows (basic RLS policies only).
- Offline sync is best-effort; conflict handling is not explicitly defined.
- Schema has multiple versions; prefer `supabase-schema-fixed.sql`.
- Migration scripts require `SUPABASE_SERVICE_KEY`; treat as sensitive and never commit.

## 15. Suggested Next Steps
- Formalize auth and RLS policies per user role.
- Add automated tests for critical data flows.
- Define a migration verification script (referenced but not present).
- Confirm web deployment strategy and production domain.

## 16. Operational Notes
### Git hygiene
- Do not commit `.env.local` or `.expo/`.
- Keep generated output (`dist/`) out of manual edits.

### Data safety
- Back up Supabase data before running migration scripts.
- Validate migrations in a staging project before production.

### Troubleshooting quick hits
- Missing Supabase data: verify `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- Migration failures: verify `SUPABASE_SERVICE_KEY` and schema applied.
- Web routing issues: confirm `vercel.json` routes to `index.html`.

## 16.1 Architecture Diagram (Placeholder)
Add a simple architecture diagram showing:
- Mobile/Web client (Expo/React Native)
- Supabase (Auth, Postgres, Storage)
- Offline cache layer (AsyncStorage/SecureStore)
- Optional web hosting (Vercel)

## 16.2 Owners and Contacts
- Product owner: Gold Arch Architecture and Construction Company
- Development owner: QuantumOps Private Limited
- Technical owner: QuantumOps Private Limited
- Design owner: QuantumOps Private Limited
- Support: QuantumOps Private Limited
- Contact: info@quantumops.com, www.quantum-ops.com

## 17. Release Checklist
- `npm install`
- `npx expo-doctor`
- Smoke test critical flows (suppliers, projects/BOM, deals, quotes, offline)
- `eas build --platform android --profile preview`
- Update `PROJECT-STATUS.md` with build metadata
