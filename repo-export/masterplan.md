# Gold.Arch Suppliers App - Master Plan

## 📋 Project Overview

Comprehensive migration and enhancement plan for transforming the Gold.Arch Suppliers App from a simple supplier directory into a full-featured Construction CRM system with premium UI/UX.

**Current State:** Google Sheets-based supplier catalog (72 suppliers, 6 categories)
**Target State:** Supabase-powered CRM with 300+ suppliers, deal pipeline, task management, and analytics

---

## 🎯 Project Goals

1. **Migrate to Supabase** - Replace Google Sheets with scalable database
2. **Scale Data** - Import and auto-categorize 200+ new suppliers
3. **Add CRM Features** - Activity tracking, deal pipeline, task management
4. **Enhance UI/UX** - Premium design system with animations and polish
5. **Implement Access Control** - Role-based permissions for owner, vendors, procurement
6. **Build Analytics** - Dashboard with insights and performance metrics
7. **Enable Collaboration** - Projects, BOM, file sharing with team

---

## 📚 Documentation Structure

This master plan is divided into focused documents:

### 1. [Migration Plan](./migration-plan.md)
**Focus:** Technical migration from Google Sheets to Supabase
- Complete database schema (16 tables)
- Row-level security (RLS) policies
- Data migration scripts
- Auto-categorization strategy
- Storage buckets configuration

### 2. [CRM Features](./crm-features.md)
**Focus:** Customer Relationship Management functionality
- Activity tracking (interaction timeline)
- Deal pipeline (quote → order → delivery)
- Task management (reminders & follow-ups)
- Communication hub (notes, @mentions, email templates)
- Analytics dashboard (KPIs, charts, insights)

### 3. [UI Enhancements](./ui-enhancements.md)
**Focus:** Design system and visual improvements
- Color palette & typography system
- Component library (enhanced cards, rows, buttons)
- Animations & micro-interactions
- Navigation structure
- Empty states & illustrations
- Advanced search & filters

### 4. [Implementation Timeline](./implementation-timeline.md)
**Focus:** Week-by-week execution plan
- 14-week complete plan
- 6-week MVP option
- Phase-by-phase breakdown
- Dependencies & milestones
- Testing & deployment strategy

---

## 🚀 Quick Start Paths

### Path A: MVP (6 Weeks) - Recommended for Testing
**Week 1-2:** Supabase setup + data migration
**Week 3-4:** Enhanced UI + authentication
**Week 5:** CRM core (activities, deals, tasks)
**Week 6:** Projects + BOM + analytics basics

**Result:** Functional CRM with premium UI, ready for real-world testing

### Path B: Full Build (14 Weeks) - Complete Solution
All features from MVP plus:
- Advanced search & filters
- Communication hub (notes, templates)
- Comprehensive analytics
- Performance optimization
- Full polish & testing

**Result:** Production-ready enterprise CRM

### Path C: Minimal (4 Weeks) - Quick Validation
**Week 1-2:** Supabase migration + existing features
**Week 3-4:** Enhanced UI only (no CRM yet)

**Result:** Improved current app, CRM features added later based on feedback

---

## 💰 Budget Summary

### Supabase Costs
- **Free Tier:** 500MB database, 1GB storage, 5GB bandwidth/month
- **Pro Tier:** $25/month (8GB database, 100GB storage, 250GB bandwidth)

### Year 1 Cost Estimates
- **MVP Testing (Months 1-6):** $0 (free tier sufficient)
- **Production (Months 7-12):** $0-300 (upgrade if needed)
- **Optional Services:** $0-60 (LLM categorization, ratings scraper)

**Total Year 1:** $0-360

---

## 🎨 Key Features Comparison

| Feature | Current App | After Migration |
|---------|-------------|-----------------|
| **Data Source** | Google Sheets API | Supabase PostgreSQL |
| **Suppliers** | 72 | 300+ |
| **Search** | Basic text search | Advanced filters (category, city, rating, verified) |
| **Access Control** | None (public) | Role-based (owner, vendor, procurement) |
| **UI Design** | Functional | Premium with animations |
| **Offline Mode** | Cached fallback | Enhanced caching strategy |
| **Interaction Tracking** | ❌ None | ✅ Activity timeline |
| **Deal Management** | ❌ None | ✅ Kanban pipeline |
| **Task Management** | ❌ None | ✅ Reminders & follow-ups |
| **Projects** | ❌ None | ✅ With BOM & file uploads |
| **Analytics** | ❌ None | ✅ Dashboard with charts |
| **Collaboration** | ❌ None | ✅ Notes, @mentions, sharing |
| **Ratings** | ❌ None | ✅ Owner + external ratings |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────┐
│         React Native Expo App               │
│  (iOS & Android - Single Codebase)         │
└─────────────────┬───────────────────────────┘
                  │
                  │ Supabase Client SDK
                  │
┌─────────────────▼───────────────────────────┐
│             Supabase Backend                │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │   PostgreSQL Database               │   │
│  │   • 16 Tables                       │   │
│  │   • Row-Level Security (RLS)        │   │
│  │   • Real-time subscriptions         │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │   Storage Buckets                   │   │
│  │   • Project drawings (private)      │   │
│  │   • Supplier catalogs (public)      │   │
│  │   • Logos (public)                  │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │   Authentication                    │   │
│  │   • Email/password                  │   │
│  │   • JWT tokens                      │   │
│  │   • Secure storage                  │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

---

## 🎯 Success Metrics

### Technical Metrics
- [ ] App loads in <2 seconds with cached data
- [ ] Database queries return in <500ms
- [ ] Zero data loss during migration
- [ ] Offline mode works for cached data
- [ ] 60 FPS animations

### Business Metrics
- [ ] 200+ new vendors successfully imported
- [ ] >70% auto-categorization accuracy
- [ ] 100% of supplier interactions tracked
- [ ] 50+ active deals managed
- [ ] 10+ projects with BOM shared
- [ ] Owner can rate all suppliers

### User Experience Metrics
- [ ] "Wow" factor on first launch
- [ ] Users find suppliers in <3 taps
- [ ] No breaking changes to existing workflows
- [ ] Procurement staff can access BOM without seeing full projects

---

## 🔒 Security & Access Control

### User Roles

1. **Owner (Customer)**
   - Full access to everything
   - Can rate suppliers
   - Can create projects
   - Can grant access to others
   - Can view all analytics

2. **Vendor/Supplier**
   - View their own supplier profile
   - Update their information
   - View shared projects (when granted access)
   - Cannot see other suppliers' ratings

3. **Procurement Staff**
   - View all suppliers
   - View BOM for assigned projects
   - Cannot see architectural drawings (unless granted)
   - Can update BOM status (ordered, received)
   - Cannot rate suppliers

4. **Admin**
   - Same as Owner
   - Can manage users
   - Can import data

---

## 📊 Database Tables Overview

### Core Tables
1. **profiles** - User accounts with roles
2. **categories** - Supplier categories with icons
3. **suppliers** - Enhanced supplier information
4. **supplier_rating_history** - Rating audit trail

### CRM Tables
5. **activities** - Interaction timeline (calls, emails, meetings)
6. **deals** - Deal pipeline management
7. **quotes** - Quote documents
8. **tasks** - Task management with reminders
9. **notes** - Internal collaboration

### Project Tables
10. **projects** - Project overview
11. **project_files** - Architectural drawings & documents
12. **project_bom_items** - Bill of Materials
13. **project_access** - Access control per project

### Supporting Tables
14. **email_templates** - Communication templates
15. **import_batches** - Data import tracking
16. **notifications** - User notifications (future)

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React Native 0.81.5
- **Platform:** Expo SDK 54
- **Routing:** expo-router (file-based)
- **State Management:** React hooks + Context
- **Animations:** react-native-reanimated
- **Charts:** react-native-chart-kit
- **Icons:** @expo/vector-icons

### Backend
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Storage:** Supabase Storage
- **API:** Supabase REST API + Realtime

### Development Tools
- **Build:** EAS Build (Expo Application Services)
- **Testing:** Expo Go (iOS) + APK (Android)
- **Version Control:** Git
- **CI/CD:** GitHub Actions (optional)

---

## 📖 How to Use This Documentation

### For Project Managers
1. Read this master plan for overview
2. Review [Implementation Timeline](./implementation-timeline.md) for scheduling
3. Track progress against milestones
4. Review budget in each document

### For Developers
1. Start with [Migration Plan](./migration-plan.md) for database setup
2. Reference [UI Enhancements](./ui-enhancements.md) for component specs
3. Use [CRM Features](./crm-features.md) for feature implementation
4. Follow [Implementation Timeline](./implementation-timeline.md) for order of work

### For Stakeholders
1. Read this master plan for goals and vision
2. Review feature comparison table
3. Understand success metrics
4. Choose implementation path (MVP vs Full)

---

## 🚧 Risks & Mitigations

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Supabase free tier exceeded | Medium | Low | Monitor usage monthly, optimize queries |
| Data loss during migration | High | Low | Backup existing data, test migration thoroughly |
| RLS policy bugs | Medium | Medium | Thorough testing, use Supabase testing tools |
| Performance issues | Medium | Low | Implement pagination, lazy loading, caching |
| Offline mode degradation | Low | Low | Keep local JSON fallback |

### Business Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Low user adoption | Medium | Medium | Start with owner-only, add features based on feedback |
| Auto-categorization accuracy | Low | Medium | Manual review UI for corrections |
| Budget overruns | Low | Low | Use free tier, monitor costs weekly |
| Scope creep | Medium | High | Stick to MVP first, add features incrementally |

---

## 🎓 Learning Resources

### Supabase
- [Official Docs](https://supabase.com/docs)
- [RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [React Native Quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/reactnative)

### React Native
- [Expo Docs](https://docs.expo.dev/)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- [Expo Router](https://docs.expo.dev/router/introduction/)

### Design
- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Material Design 3](https://m3.material.io/)
- [Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

## 📝 Change Log

### Version 1.0 (Current)
- Initial master plan created
- Defined all 5 documentation files
- Established MVP and full build paths
- Added CRM features to original migration plan
- Enhanced UI/UX specifications

---

## 👥 Team & Responsibilities

### Roles Needed

1. **Backend Developer** (Supabase + Database)
   - Set up Supabase project
   - Implement database schema
   - Configure RLS policies
   - Build migration scripts

2. **Frontend Developer** (React Native + UI)
   - Implement design system
   - Build components
   - Integrate Supabase client
   - Add animations

3. **Full-Stack Developer** (Features)
   - Implement CRM features
   - Build analytics dashboard
   - Create project management module
   - Integrate file uploads

4. **QA/Tester**
   - Test all user flows
   - Verify RLS policies
   - Check offline mode
   - Performance testing

5. **Product Owner/Designer** (Optional)
   - Review UI/UX
   - Provide feedback
   - Create illustrations for empty states
   - Design custom icons

**Note:** For a small team, roles can be combined. A single full-stack developer can handle everything over 14 weeks.

---

## 📞 Support & Questions

For questions about:
- **Database/Backend:** See [Migration Plan](./migration-plan.md)
- **CRM Features:** See [CRM Features](./crm-features.md)
- **UI/Design:** See [UI Enhancements](./ui-enhancements.md)
- **Timeline/Planning:** See [Implementation Timeline](./implementation-timeline.md)

---

## ✅ Next Steps

1. **Choose implementation path:**
   - [ ] MVP (6 weeks) - Recommended
   - [ ] Full Build (14 weeks)
   - [ ] Minimal (4 weeks)

2. **Set up development environment:**
   - [ ] Create Supabase project
   - [ ] Configure local development
   - [ ] Set up Git repository

3. **Begin Phase 1:**
   - [ ] Follow [Migration Plan](./migration-plan.md)
   - [ ] Set up database schema
   - [ ] Migrate existing data

4. **Track progress:**
   - [ ] Use [Implementation Timeline](./implementation-timeline.md)
   - [ ] Mark completed phases
   - [ ] Adjust timeline as needed

---

**Last Updated:** 2025-01-25
**Version:** 1.0
**Status:** Ready for Implementation
