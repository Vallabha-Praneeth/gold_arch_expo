# Gold.Arch Suppliers App - Feature Expansion Master Plan
**Created:** December 19, 2025
**Status:** Planning Phase

---

## 📊 Current State Analysis

### ✅ COMPLETED FEATURES (Paths A, B, C)

**PATH A - Enhanced Suppliers**
- ✅ Logo uploads with image picker
- ✅ 5-star rating system (owner ratings)
- ✅ Notes/comments with pinning
- ✅ Verified & Featured badges
- ✅ Filters: Verified, Featured, 4+ Rating
- ✅ Sort: Name, Rating, City
- ✅ Enhanced supplier cards with metadata

**PATH B - Projects & BOM**
- ✅ Project CRUD operations
- ✅ 6 project statuses (planning → completed)
- ✅ Bill of Materials (BOM) management
- ✅ Supplier linking to BOM items
- ✅ Automatic cost calculation
- ✅ Budget tracking per project
- ✅ Total project cost aggregation

**PATH C - Deal Pipeline & CRM**
- ✅ Deal CRUD operations
- ✅ 6-stage deal pipeline (inquiry → confirmed)
- ✅ List & Pipeline (Kanban) views
- ✅ Activity timeline (5 types: note, call, email, meeting, task)
- ✅ Win/Loss tracking
- ✅ Supplier & project integration
- ✅ Estimated value & probability tracking

### 📁 Current File Structure

**Hooks (Data Management):**
- `useSuppliers.js` - Supplier CRUD + ratings + notes ✅
- `useSupplierUpdate.js` - Logo & rating updates ✅
- `useProjects.js` - Project CRUD ✅
- `useBOM.js` - BOM management ✅
- `useDeals.js` - Deal pipeline CRUD ✅
- `useActivities.js` - Activity tracking ✅

**Screens:**
- `app/index.js` - Home with categories ✅
- `app/category/[category].js` - Supplier list with filters ✅
- `app/supplier/[id].js` - Supplier detail ✅
- `app/projects.js` - Projects list ✅
- `app/project/[id].js` - Project detail with BOM ✅
- `app/deals.js` - Deals list + pipeline ✅
- `app/deal/[id].js` - Deal detail with activities ✅

### 🗄️ Database Tables (Available but Not Yet Used)

**Underutilized Tables:**
- `quotes` - Quote management system (EXISTS but not implemented in UI)
- `quote_line_items` - Line items for quotes (EXISTS but not implemented)
- `tasks` - Task management (EXISTS but not implemented)
- `notes` - Standalone notes (Currently only used via supplier notes)
- `profiles` - User profiles (Exists for future auth)
- `supplier_rating_history` - Rating change history (Exists but not tracked)

**Opportunity:** We have database tables ready for Quotes and Tasks!

---

## 🎯 8 NEW FEATURE SETS - DETAILED IMPLEMENTATION PLAN

### **FEATURE SET 1: Quote Management System** ⭐ HIGH PRIORITY
**Business Value:** CRITICAL - Core procurement workflow
**Complexity:** High
**Estimated Time:** 2-3 hours
**Dependencies:** Deals, Suppliers, Projects (all exist)

#### Features to Build:
1. **Quote Request Management**
   - Create quote requests from deals
   - Link to suppliers and projects
   - Specify items/materials needed
   - Set deadline for quote submission
   - Track quote request status

2. **Quote Submission & Comparison**
   - Suppliers submit quotes (or admin enters)
   - Multiple quotes per deal
   - Side-by-side comparison view
   - Line item breakdown
   - Total comparison matrix

3. **Quote Line Items**
   - Item name, description, quantity
   - Unit price, total price
   - Delivery time
   - Warranty terms
   - Notes per line item

4. **Quote Versioning**
   - Track quote revisions
   - Compare v1 vs v2
   - Accept/reject functionality
   - Negotiation history

5. **Quote to Order Conversion**
   - Accept quote → Create PO
   - Link to deal stage progression
   - Archive rejected quotes

#### Files to Create:
- `hooks/useQuotes.js` - Quote CRUD + comparison logic
- `hooks/useQuoteLineItems.js` - Line items management
- `app/quotes.js` - Quotes list screen
- `app/quote/[id].js` - Quote detail/comparison screen
- `components/QuoteComparison.js` - Side-by-side comparison UI
- `components/QuoteLineItem.js` - Line item component

#### Database Schema:
✅ **Already exists!** Tables: `quotes`, `quote_line_items`

---

### **FEATURE SET 2: Search & Advanced Filtering** ⭐ HIGH PRIORITY
**Business Value:** HIGH - Improves user productivity
**Complexity:** Medium
**Estimated Time:** 1.5-2 hours
**Dependencies:** All existing screens

#### Features to Build:
1. **Global Search**
   - Search bar in header/navigation
   - Search across: Suppliers, Projects, Deals, Quotes
   - Real-time search results
   - Category-based result grouping
   - Recent searches history

2. **Advanced Filters Per Screen**
   - **Projects:** Filter by status, budget range, date range
   - **Deals:** Filter by stage, value range, probability, supplier, project
   - **Suppliers:** Additional filters (city, category, rating range)
   - **Quotes:** Filter by status, date, supplier, value

3. **Saved Filter Presets**
   - Save common filter combinations
   - Quick access to saved filters
   - Share filters with team (future)

4. **Search within Results**
   - Filter results after initial query
   - Refinement chips
   - Clear all filters button

#### Files to Create:
- `components/GlobalSearch.js` - Global search component
- `hooks/useGlobalSearch.js` - Search logic across tables
- `hooks/useFilters.js` - Advanced filter management
- `app/search.js` - Global search results screen

#### Technical Approach:
- Use Supabase full-text search (`tsquery`, `tsvector`)
- Client-side filtering for instant feedback
- Debounced search to reduce API calls
- Persist search history in AsyncStorage

---

### **FEATURE SET 3: Dashboard & Analytics** ⭐ HIGH PRIORITY
**Business Value:** HIGH - Business insights & KPIs
**Complexity:** Medium-High
**Estimated Time:** 2-3 hours
**Dependencies:** Projects, Deals, Suppliers

#### Features to Build:
1. **Overview Dashboard**
   - Total pipeline value
   - Deals by stage (visual distribution)
   - Active projects count
   - Monthly revenue trend
   - Win rate percentage
   - Top suppliers by volume

2. **Deal Pipeline Analytics**
   - Value by stage (bar chart)
   - Conversion rate per stage
   - Average deal cycle time
   - Deals aging in each stage
   - Expected close this month

3. **Project Analytics**
   - Budget vs actual costs
   - Projects by status
   - On-time delivery rate
   - Total project value
   - Average project budget

4. **Supplier Performance**
   - Top 10 suppliers by value
   - Average rating by category
   - Most used suppliers
   - Supplier reliability score
   - Response time metrics

5. **Date Range Filters**
   - This month, last month, quarter
   - Year-to-date
   - Custom date range
   - Compare periods

#### Files to Create:
- `app/dashboard.js` - Main dashboard screen
- `hooks/useDashboard.js` - Analytics calculations
- `components/MetricCard.js` - KPI display card
- `components/DealPipelineChart.js` - Visual pipeline
- `components/BudgetChart.js` - Budget comparison chart
- `components/SupplierRankings.js` - Top suppliers list

#### Technical Approach:
- Supabase aggregation queries (COUNT, SUM, AVG)
- Cached calculations for performance
- React Native Charts library (Victory Native or Recharts)
- Real-time updates via Supabase subscriptions

---

### **FEATURE SET 4: Enhanced Communication** ⭐ MEDIUM PRIORITY
**Business Value:** MEDIUM-HIGH - Improves workflow efficiency
**Complexity:** Medium
**Estimated Time:** 1.5-2 hours
**Dependencies:** Suppliers, Deals, Activities

#### Features to Build:
1. **Communication Templates**
   - Pre-defined email/SMS templates
   - Variable substitution (supplier name, deal value, etc.)
   - Template categories (quote request, follow-up, etc.)
   - Custom template creation

2. **Bulk Communication**
   - Select multiple suppliers
   - Send bulk SMS/Email
   - Personalization per recipient
   - Track sent status

3. **Activity Log Integration**
   - Auto-log communications to deal timeline
   - Link emails/calls to specific deals
   - Communication history per supplier

4. **Quick Actions**
   - One-tap call from supplier/deal
   - One-tap email with template
   - WhatsApp integration (if available)
   - Share supplier details

#### Files to Create:
- `hooks/useCommunication.js` - Communication management
- `hooks/useTemplates.js` - Template CRUD
- `components/CommunicationPanel.js` - Quick actions UI
- `components/TemplateSelector.js` - Template picker
- `app/templates.js` - Template management screen

#### Technical Approach:
- React Native Linking for calls/emails
- SMS integration via device APIs
- Template storage in Supabase (new table or JSON field)
- AsyncStorage for draft messages

---

### **FEATURE SET 5: Document Management** ⭐ MEDIUM PRIORITY
**Business Value:** MEDIUM - Essential for complex deals
**Complexity:** High
**Estimated Time:** 2-3 hours
**Dependencies:** Suppliers, Deals, Projects, Supabase Storage

#### Features to Build:
1. **File Attachments**
   - Upload PDFs, images, docs
   - Attach to suppliers, deals, projects, quotes
   - File preview (images, PDFs)
   - Download/share files

2. **Photo Gallery**
   - Multiple photos per supplier
   - Project photos (before/after)
   - Product images
   - Swipeable gallery view

3. **Document Organization**
   - Categorize by type (quote, invoice, contract, catalog)
   - Folder structure per project
   - Search documents
   - Sort by date, name, type

4. **Document Viewer**
   - In-app PDF viewer
   - Image zoom/pan
   - Share via native share sheet
   - Download to device

#### Files to Create:
- `hooks/useDocuments.js` - Document CRUD + upload
- `components/DocumentPicker.js` - File picker component
- `components/DocumentViewer.js` - PDF/image viewer
- `components/PhotoGallery.js` - Swipeable image gallery
- `app/documents.js` - Documents list screen

#### Database Schema:
Need to add: `documents` table
```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY,
  supplier_id UUID REFERENCES suppliers,
  deal_id UUID REFERENCES deals,
  project_id UUID REFERENCES projects,
  quote_id UUID REFERENCES quotes,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  category TEXT,
  uploaded_by UUID REFERENCES profiles,
  created_at TIMESTAMPTZ
);
```

#### Technical Approach:
- Expo DocumentPicker for file selection
- Expo ImagePicker (already installed) for photos
- Supabase Storage for file hosting
- React Native PDF viewer library
- Chunked upload for large files

---

### **FEATURE SET 6: Notifications & Reminders** ⭐ MEDIUM PRIORITY
**Business Value:** MEDIUM - Keeps users engaged
**Complexity:** Medium-High

**Estimated Time:** 2-2.5 hours
**Dependencies:** Tasks, Deals, Activities

#### Features to Build:
1. **Push Notifications**
   - Deal stage changes
   - New activities added
   - Task due reminders
   - Quote received alerts
   - Project milestone updates

2. **In-App Notifications**
   - Notification center/inbox
   - Mark as read/unread
   - Notification badge count
   - Action buttons (view deal, mark done)

3. **Smart Reminders**
   - Follow-up reminders for deals
   - Task due date reminders
   - Quote deadline alerts
   - Project timeline reminders
   - Stale deal warnings (no activity in X days)

4. **Notification Settings**
   - Enable/disable per category
   - Quiet hours configuration
   - Frequency settings
   - Email digest option

#### Files to Create:
- `hooks/useNotifications.js` - Notification management
- `hooks/useReminders.js` - Reminder scheduling
- `components/NotificationCenter.js` - Notification inbox
- `components/NotificationBadge.js` - Badge component
- `app/notifications.js` - Notifications screen
- `app/settings/notifications.js` - Settings screen

#### Technical Approach:
- Expo Notifications API
- Local notifications for reminders
- Push notifications via Expo Push Notification service
- Notification scheduling based on task/deal dates
- Supabase real-time subscriptions for live updates

---

### **FEATURE SET 7: Team Collaboration** ⭐ LOWER PRIORITY
**Business Value:** MEDIUM - Useful for growing businesses
**Complexity:** High
 25-30k
**Estimated Time:** 3-4 hours
**Dependencies:** Profiles, Auth, All entities

#### Features to Build:
1. **User Authentication**
   - Email/password sign-up
   - Social auth (Google, Apple)
   - Email verification
   - Password reset
   - User profile management

2. **Role-Based Access**
   - Owner, Admin, Procurement, Vendor roles
   - Permission system (view, edit, delete)
   - Restrict sensitive data by role

3. **Team Management**
   - Invite team members
   - Assign deals to users
   - Assign tasks to users
   - View team activity feed

4. **Collaboration Features**
   - @mentions in notes
   - Activity assignments
   - Shared deals/projects
   - Comments & discussions
   - Team chat (future)

5. **Activity Feed**
   - Who did what, when
   - Filter by user
   - Filter by entity type
   - Real-time updates

#### Files to Create:
- `hooks/useAuth.js` - Authentication logic
- `hooks/useTeam.js` - Team management
- `hooks/usePermissions.js` - Role-based access
- `app/auth/login.js` - Login screen
- `app/auth/signup.js` - Sign-up screen
- `app/team.js` - Team management screen
- `app/settings/profile.js` - User profile screen
- `components/UserAvatar.js` - Avatar component
- `components/TeamMemberSelector.js` - User picker

#### Database Schema:
✅ **Already exists!** Table: `profiles` with `role` field

#### Technical Approach:
- Supabase Auth (built-in)
- Row Level Security (RLS) policies
- Real-time collaboration via Supabase subscriptions
- Optimistic UI updates

---

### **FEATURE SET 8: Inventory/Stock Tracking** ⭐ LOWER PRIORITY
**Business Value:** LOW-MEDIUM - Niche use case
**Complexity:** Medium
**Estimated Time:** 1.5-2 hours
**Dependencies:** Suppliers, Projects

#### Features to Build:
1. **Inventory Management**
   - Track materials in stock
   - Link to suppliers
   - Quantity tracking
   - Unit of measurement
   - Storage location

2. **Stock Levels & Alerts**
   - Current stock quantity
   - Minimum stock threshold
   - Low stock alerts
   - Reorder point triggers

3. **Usage Tracking**
   - Allocate stock to projects
   - Usage history
   - Stock movements (in/out)
   - Wastage tracking

4. **Reorder Management**
   - Suggested reorder quantities
   - Link to preferred suppliers
   - Auto-create quote requests
   - Purchase order generation

5. **Inventory Reports**
   - Stock value
   - Fast/slow moving items
   - Stock turnover rate
   - Shortage reports

#### Files to Create:
- `hooks/useInventory.js` - Inventory CRUD
- `hooks/useStockMovements.js` - Track ins/outs
- `app/inventory.js` - Inventory list screen
- `app/inventory/[id].js` - Item detail screen
- `components/StockLevelIndicator.js` - Visual stock level

#### Database Schema:
Need to add: `inventory`, `stock_movements` tables
```sql
CREATE TABLE inventory (
  id UUID PRIMARY KEY,
  item_name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  supplier_id UUID REFERENCES suppliers,
  current_quantity DECIMAL,
  unit TEXT,
  min_threshold DECIMAL,
  reorder_point DECIMAL,
  unit_cost DECIMAL,
  location TEXT,
  created_at TIMESTAMPTZ
);

CREATE TABLE stock_movements (
  id UUID PRIMARY KEY,
  inventory_id UUID REFERENCES inventory,
  movement_type TEXT, -- 'in', 'out', 'adjustment'
  quantity DECIMAL,
  project_id UUID REFERENCES projects,
  notes TEXT,
  created_at TIMESTAMPTZ
);
```

---

## 📊 PRIORITIZATION MATRIX

### Priority 1 (Implement First) - High Value, Foundation Features
1. **Quote Management** - Critical business workflow, tables exist
2. **Search & Filtering** - Improves UX across all screens
3. **Dashboard & Analytics** - Business insights, decision-making

**Estimated Total:** 5-8 hours

### Priority 2 (Implement Second) - Enhances Core Features
4. **Enhanced Communication** - Workflow efficiency
5. **Document Management** - Essential for deals/projects
6. **Notifications & Reminders** - User engagement

**Estimated Total:** 5-7.5 hours

### Priority 3 (Implement Last) - Advanced/Niche Features
7. **Team Collaboration** - For scaling businesses
8. **Inventory Tracking** - Specific use case

**Estimated Total:** 4.5-6 hours

---

## 🗺️ IMPLEMENTATION ROADMAP

### Phase 1: Foundation & Core Enhancements
**Goal:** Build critical business features

**Step 1:**
- ✅ Quote Management System
  - Quote requests
  - Quote comparison
  - Line items
  - Accept/reject flow

**Step 2:**
- ✅ Search & Advanced Filtering
  - Global search
  - Advanced filters per screen
  - Saved filters

**Step 3:**
- ✅ Dashboard & Analytics
  - Overview dashboard
  - Deal pipeline analytics
  - Supplier performance

### Phase 2: Workflow & Productivity
**Goal:** Streamline daily operations

**Step 4:**
- ✅ Enhanced Communication
  - Templates
  - Bulk messaging
  - Quick actions

**Step 5:**
- ✅ Document Management
  - File uploads
  - Photo galleries
  - Document viewer

**Step 6:**
- ✅ Notifications & Reminders
  - Push notifications
  - Smart reminders
  - Notification center

### Phase 3: Scaling & Specialization
**Goal:** Enable team growth and specialized workflows

**Step 7:**
- ✅ Team Collaboration
  - User authentication
  - Role-based access
  - Team features

**Step 8:**
- ✅ Inventory Tracking
  - Stock management
  - Usage tracking
  - Reorder alerts

---

## 🔍 MISSING FEATURES FROM PREVIOUS SESSIONS

After reviewing all documentation, here are features mentioned but not yet implemented:

### From Database Schema (Tables Exist, No UI):
1. ✅ **Quotes System** - Tables exist, no UI (Priority 1)
2. ✅ **Tasks Management** - Table exists, minimal use (Could add to Feature Set 6)
3. ✅ **Standalone Notes** - Table exists, only used in supplier notes
4. ✅ **Rating History** - Table exists, not tracking changes

### From CRM Features Doc (crm-features.md):
- Most deal/activity features are implemented ✅
- Missing: Email integration (Part of Feature Set 4)
- Missing: File attachments (Part of Feature Set 5)
- Missing: Team assignments (Part of Feature Set 7)

### From UI Enhancements Doc:
- Most UI features implemented ✅
- Missing: Dark mode (not in 8 feature sets, could add)
- Missing: Export to Excel/PDF (could add to analytics)

### Additional Gaps Identified:
1. **Quote Management** - Biggest gap, tables ready
2. **Global Search** - No search across entities
3. **Analytics Dashboard** - No reporting/insights
4. **Task Management UI** - Table exists, no screens
5. **Document Attachments** - Mentioned but not built
6. **Push Notifications** - Not implemented
7. **User Authentication** - Profiles table exists, no auth flow
8. **Export Capabilities** - No data export

---

## 💾 TECHNICAL REQUIREMENTS

### New Dependencies to Install:
- **Search:** Native search indexing
- **Charts:** `victory-native` or `react-native-chart-kit`
- **Documents:** `expo-document-picker`, `react-native-pdf`
- **Notifications:** `expo-notifications` (may need configuration)
- **Auth:** Supabase Auth (already included)
- **File Upload:** `expo-file-system` (may need)

### Database Migrations Needed:
1. Add `documents` table (Feature Set 5)
2. Add `inventory` and `stock_movements` tables (Feature Set 8)
3. Add `communication_templates` table (Feature Set 4)
4. Add `notifications` table (Feature Set 6)

### Performance Considerations:
- Implement pagination for large lists (suppliers, deals, projects)
- Add caching layer for analytics (AsyncStorage or Redis)
- Optimize images (compression, lazy loading)
- Debounce search queries
- Use React.memo for expensive components

---

## 📈 SUCCESS METRICS

### Phase 1 Metrics:
- Quote conversion rate
- Time to find suppliers (search speed)
- Dashboard daily active users
- Number of quotes managed

### Phase 2 Metrics:
- Communication response time
- Documents uploaded per deal
- Notification engagement rate
- Task completion rate

### Phase 3 Metrics:
- Team collaboration usage
- User retention rate
- Inventory accuracy
- Stock turnover improvement

---

## 🎯 NEXT STEPS

1. **User Review:** Get feedback on this plan
2. **Prioritization:** Confirm which features to build first
3. **Timeline:** Decide implementation schedule

---

### My Recommendation: **Approach A**
**Why:**
1. Quotes are critical - tables exist, just need UI
2. Search dramatically improves UX
3. Dashboard provides immediate business insights
4. These three features complement each other well

---



