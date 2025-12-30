# Gold.Arch Suppliers App – Comprehensive Project Plan (Andy)

## 0) Executive Snapshot
- Vision: Transform the Google Sheets supplier catalog into a Supabase-powered, mobile-first construction CRM with supplier management, projects/BOM, deal pipeline, activities, analytics, and premium UX.
- Status: All PATH A/B/C features delivered (suppliers polish, projects+BOM, deals+activities). Latest APK built with crash fix and navigation to Projects/Deals. Database live with 70 suppliers across 6 categories and 16 tables.
- Stack: Expo (React Native 0.81.5, Expo SDK 54, Expo Router), Supabase (Postgres, Storage, Auth), EAS builds (Android package `com.goldarch.suppliers`), offline cache with JSON fallback.
- Key Risks: Auth/RLS not enforced in client yet; reliance on public storage for logos; older APKs crash; no automated test suite.

## 1) Objectives & Success Criteria
- Product goals (from masterplan): Replace Sheets, scale to 300+ suppliers, deliver CRM (activities, deals, tasks), polished UI, role-based access, analytics, collaboration.
- Technical success: <2s app load with cache; <500ms DB queries; zero data loss; 60 FPS animations; stable offline cache.
- Business success: 300+ vendors with >70% auto-categorization accuracy; 50+ active deals; 10+ projects with BOM; full interaction history; top suppliers rated.
- UX success: <3 taps to find supplier; “wow” first-launch experience; clear navigation to suppliers/projects/deals; accessible UI (labels, contrast, touch targets).

## 2) Current State (What We Have)
- Features live: Categories grid; supplier list/detail with logos, ratings, notes, verified/featured badges; filters/sorts; projects list/detail with BOM, cost totals, supplier linking; deals list + pipeline (Kanban) with stages, activities timeline; search; offline cache (24h) with local JSON fallback.
- Code assets: Hooks (`useSuppliers`, `useProjects`, `useBOM`, `useDeals`, `useActivities`, `useSupplierUpdate`); components (CategoryCard, SupplierRow, Rating/RatingDisplay, SupplierNotes); screens (`app/index.js`, `app/category/[category].js`, `app/supplier/[id].js`, `app/projects.js`, `app/project/[id].js`, `app/deals.js`, `app/deal/[id].js`).
- Data & infra: Supabase schema (16 tables) deployed; 70 suppliers/6 categories loaded; storage bucket `supplier-assets` configured; migration scripts in `scripts/`; schemas in `supabase-schema-fixed.sql`.
- Builds: Latest stable APK ID `28c11588-6eb7-4087-bf13-0ff81bf389ae` with crash fix + PATH A/B/C; older builds pre-Dec 3 crash (retire).
- Documentation set: `masterplan.md`, `migration-plan.md`, `implementation-timeline.md`, `crm-features.md`, `ui-enhancements.md`, `PATH-A/B/C-SUMMARY.md`, `PROJECT-STATUS.md`, build/troubleshooting guides.

## 3) Scope & Phasing (Aligned to Masterplan Paths)
- Path choices (already completed): 
  - PATH A (MVP polish) – suppliers enhancements ✅
  - PATH B (Projects/BOM) ✅
  - PATH C (Deals/CRM) ✅
- Forward-looking phases (new):
  - Phase 1 (Weeks 1-2): Stabilize + Auth + QA
  - Phase 2 (Weeks 3-4): Quotes & Documents
  - Phase 3 (Weeks 5-6): Analytics & Reporting
  - Phase 4 (Weeks 7-8): Collaboration & Notifications
  - Phase 5 (Weeks 9-10): Performance & Scale

## 4) Detailed Delivery Plan
### Phase 1 (Weeks 1-2) – Stabilize, Auth, QA
- Auth & RLS: Supabase Auth screens (login/signup), AuthContext; role-aware UI (owner/admin/vendor/procurement); enforce writes via policies; hide admin actions for non-owners.
- Hardening: Add error boundaries; Sentry/Expo crash + analytics; version label in app; gate uploads on network/auth.
- QA: Add smoke tests (Detox/Expo E2E) covering suppliers → rate/note/logo upload → project create + BOM add/link → deal create → stage change → activity add → offline reload. Add `npm` scripts for `expo-doctor` and Supabase connectivity check.
- Release: New APK build (preview), tagged; retire pre-Dec 3 links; update `PROJECT-STATUS.md` with date/build ID.
- Data safety: Validate storage policies; DB backup; schema snapshot.

### Phase 2 (Weeks 3-4) – Quotes & Documents
- Quotes: Create quotes from BOM or deals; versioning; status (pending/accepted/rejected/expired); totals (subtotal/tax/total); currency support.
- Files: Private bucket for quotes; signed URLs; upload from deal/quote screens.
- Activity linkage: Auto-log quote events in activities; optional reminders for expiry.

### Phase 3 (Weeks 5-6) – Analytics & Reporting
- Dashboard KPIs: Total suppliers, active deals, pipeline value, win rate, projects active, BOM spend.
- Charts: Spend trend (line), category distribution (pie), deal funnel, rating distribution.
- Exports: CSV for suppliers/deals/projects; scheduled snapshots stored in storage.

### Phase 4 (Weeks 7-8) – Collaboration & Notifications
- @Mentions in notes; task assignments; activity/task notifications; stage-change alerts.
- Push notifications: Expo push setup; preferences per user; simple SLA/reminder rules.

### Phase 5 (Weeks 9-10) – Performance & Scale
- Pagination + caching metrics; DB indexes per query hotspots; image thumb pipeline; bundle size trimming; offline cache versioning.

## 5) Milestones & Health (Text Chart)
- Week 1: Auth MVP + smoke suite → Green
- Week 2: Signed APK with auth + crash/analytics → Green
- Week 4: Quotes + attachments live → Yellow (storage policy dependency)
- Week 6: Analytics dashboard v1 → Yellow
- Week 8: Notifications + collaboration → Yellow
- Week 10: Perf hardening complete → Yellow

## 6) Architecture & Data
- App: Expo Router file-based nav; React hooks; RN Reanimated; vector-icons; offline cache with AsyncStorage (24h TTL) and local JSON fallback.
- Backend: Supabase Postgres (16 tables: profiles, categories, suppliers, supplier_rating_history, activities, deals, quotes, tasks, notes, projects, project_files, project_bom_items, project_access, email_templates, import_batches, notifications), RLS policies defined in `migration-plan.md`.
- Storage: Public bucket `supplier-assets` for logos; future private buckets for quotes/project files with signed URLs.
- Relationships: Suppliers ↔ BOM ↔ Projects; Suppliers/Projects ↔ Deals ↔ Activities; Notes/Tasks linked to supplier/project/deal.

## 7) Risks & Mitigations
- Auth/RLS not enforced in client → Deliver Phase 1 auth + role UI + policy verification; negative tests with non-owner.
- Storage misconfig → Re-run storage policy SQL; add runtime preflight check; move sensitive docs to private buckets.
- Old APK usage → Centralize download link; in-app version label; deprecate pre-Dec 3 builds in docs.
- No automated tests → Add smoke E2E + lint in CI in Phase 1; block release on smoke pass.
- Performance at scale (300+ suppliers) → Add pagination/indexes in Phase 5; image thumbs.

## 8) Testing Strategy
- Smoke (pre-release): Suppliers list/detail (rate/note/logo), Projects create + BOM add/link, Deals create + stage change + activities, Offline reload, Search/filter/sort.
- Regression (Phase 1+): Auth flows, storage upload, cache fallback, RLS negative tests.
- Performance: Load time, query latency (<500ms), image load, offline cache hit rate.
- Devices: At least 2 Android devices (different OS levels) + Expo Go for rapid iteration.

## 9) Release & Change Management
- Branching: `release/*` for builds; tag APK IDs.
- Changelog: Update `PROJECT-STATUS.md` with date/build ID and notes.
- Distribution: EAS build (preview for APK, production for AAB later); retire old links.
- Secrets: Add Supabase keys to EAS secrets; verify `.env.local` parity.

## 10) Metrics & Monitoring
- Product: Active deals, pipeline value, win rate, projects with BOM, supplier rating coverage.
- Reliability: Crash-free sessions, Supabase error rate, upload success.
- Performance: App start time, query latency, image load time.
- Quality: Smoke/E2E pass rate, APK install success, offline cache hit rate.
- Analytics/Crash: Sentry/Expo insights; log critical events (login, upload, create/update mutations, stage moves).

## 11) Budget & Ops (from masterplan)
- Supabase: Free → Pro $25/mo as usage grows; expected Year 1 $0–$360.
- LLM auto-categorization (future imports): $0.10–$1.00 per run.
- Push/Expo: Included in free tier initially.

## 12) Roles & Access (Target)
- Owner/Admin: Full CRUD, ratings, imports, access control.
- Vendor/Supplier: Update own profile/logo; limited visibility.
- Procurement: View suppliers, BOM; limited edits; no ratings.
- Auth wiring pending Phase 1; RLS already defined in schema.

## 13) Execution Checklist (near-term)
- Env: Verify `.env.local` values and Supabase project IDs; add anon key to EAS secrets.
- Storage: Confirm `supplier-assets` bucket + public read policies; plan private bucket for quotes.
- Build: New preview APK after auth + hardening; mark old APK deprecated.
- QA: Implement smoke script + run on 2 devices; document results.
- Docs: Update `PROJECT-STATUS.md` and `README` quickstart once auth lands.

## 14) Governance & Communication
- Cadence: Weekly checkpoint; daily standup notes mapped to Implementation Timeline.
- Issue labels: `auth`, `quotes`, `analytics`, `notifications`, `perf`, `qa`, `docs`.
- Decision log: Record scope changes in `PROJECT-STATUS.md` or a lightweight `decisions.md` (optional).

## 15) Scope (for expansions and Aditya’s requirements)
- Placeholder to capture new integrations, change requests, and expansion items before grooming and sizing.
