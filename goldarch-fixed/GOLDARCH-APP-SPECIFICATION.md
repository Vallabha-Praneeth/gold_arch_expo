# Gold.Arch Construction Suppliers App - Complete Technical Specification

## Executive Summary

**Gold.Arch** is a comprehensive supplier relationship management (SRM) mobile application designed for construction companies. Built with React Native and Expo, it enables construction professionals to manage suppliers, deals, projects, quotes, inventory, documents, and team collaboration - all synced to a Supabase PostgreSQL backend with offline-first capabilities.

**Target Users**: Construction company owners, procurement managers, project managers, and team members who need to track and manage relationships with building material suppliers.

---

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Database Schema](#database-schema)
4. [Core Features](#core-features)
5. [Hooks (Business Logic)](#hooks-business-logic)
6. [Screens/Pages](#screenspages)
7. [Components](#components)
8. [Authentication & Authorization](#authentication--authorization)
9. [Offline-First Architecture](#offline-first-architecture)
10. [Configuration Files](#configuration-files)
11. [Key Implementation Patterns](#key-implementation-patterns)
12. [Bug Fixes Applied](#bug-fixes-applied)
13. [Building & Deployment](#building--deployment)

---

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React Native | 0.81.5 | Cross-platform mobile framework |
| Expo | ~54.0.25 | Development platform & build service |
| Expo Router | ~6.0.15 | File-based routing |
| React | 19.1.0 | UI library |
| React Native Reanimated | ~4.1.1 | Animations |
| React Native Gesture Handler | ~2.28.0 | Touch handling |

### Backend & Database
| Technology | Purpose |
|------------|---------|
| Supabase | PostgreSQL database, authentication, storage |
| @supabase/supabase-js | ^2.84.0 | JavaScript client |
| AsyncStorage | Local caching for offline support |
| SecureStore | Secure token storage |

### Key Dependencies
```json
{
  "@expo/vector-icons": "^15.0.3",
  "@react-native-async-storage/async-storage": "2.2.0",
  "@react-native-community/datetimepicker": "8.4.4",
  "@react-native-community/netinfo": "11.4.1",
  "expo-document-picker": "~14.0.8",
  "expo-file-system": "~19.0.21",
  "expo-image-picker": "^17.0.8",
  "expo-notifications": "~0.32.15",
  "expo-secure-store": "~15.0.7",
  "expo-sharing": "~14.0.8"
}
```

---

## Project Structure

```
goldarch-fixed/
├── app/                          # Expo Router screens (file-based routing)
│   ├── _layout.js               # Root layout with providers
│   ├── index.js                 # Home screen (category grid)
│   ├── dashboard.js             # Analytics dashboard
│   ├── onboarding.js            # First-time user onboarding
│   ├── auth/
│   │   ├── login.js             # Login screen
│   │   └── signup.js            # Registration screen
│   ├── category/
│   │   └── [category].js        # Dynamic category view
│   ├── supplier/
│   │   └── [id].js              # Supplier detail view
│   ├── deal/
│   │   └── [id].js              # Deal detail view
│   ├── project/
│   │   └── [id].js              # Project detail view
│   ├── quote/
│   │   └── [id].js              # Quote detail view
│   ├── inventory/
│   │   └── [id].js              # Inventory item detail
│   ├── deals.js                 # Deals list/pipeline
│   ├── projects.js              # Projects list
│   ├── tasks.js                 # Tasks management
│   ├── quotes.js                # Quotes list
│   ├── inventory.js             # Inventory management
│   ├── documents.js             # Document management
│   ├── templates.js             # Quote/document templates
│   ├── notifications.js         # Notification center
│   ├── team.js                  # Team management
│   ├── profile.js               # User profile
│   ├── settings.js              # App settings
│   ├── activity.js              # Activity feed
│   └── search.js                # Global search
│
├── hooks/                        # React hooks (business logic)
│   ├── useAuth.js               # Authentication & user management
│   ├── useSuppliers.js          # Supplier CRUD operations
│   ├── useDeals.js              # Deal pipeline management
│   ├── useProjects.js           # Project management
│   ├── useTasks.js              # Task management
│   ├── useQuotes.js             # Quote management
│   ├── useInventory.js          # Inventory management
│   ├── useDocuments.js          # Document upload/management
│   ├── useBOM.js                # Bill of Materials
│   ├── useTeam.js               # Team & permissions
│   ├── useNotifications.js      # Push notifications
│   ├── useTheme.js              # Dark/light mode
│   ├── useOnboarding.js         # Onboarding state
│   ├── useDashboard.js          # Dashboard metrics
│   ├── useGlobalSearch.js       # Cross-entity search
│   ├── useOfflineSync.js        # Offline sync logic
│   ├── useActivities.js         # Activity logging
│   ├── useRatingHistory.js      # Supplier ratings
│   ├── useReminders.js          # Reminder system
│   ├── useStockMovements.js     # Inventory tracking
│   ├── useTemplates.js          # Template management
│   ├── useCommunication.js      # Email/call logging
│   ├── useBackupRestore.js      # Data backup
│   └── useSupplierUpdate.js     # Supplier editing
│
├── components/                   # Reusable UI components
│   ├── AnimatedButton.js        # Animated touch feedback
│   ├── AnimatedView.js          # Animated containers
│   ├── CategoryCard.js          # Category grid cards
│   ├── DocumentPicker.js        # File selection
│   ├── ErrorBoundary.js         # Error handling wrapper
│   ├── NotificationBadge.js     # Notification indicators
│   ├── PhotoGallery.js          # Image gallery
│   ├── Rating.js                # Star rating input
│   ├── RatingHistory.js         # Rating timeline
│   ├── Skeleton.js              # Loading placeholders
│   ├── StockLevelIndicator.js   # Inventory levels
│   ├── SupplierNotes.js         # Notes management
│   ├── SupplierRow.js           # Supplier list item
│   ├── SyncStatus.js            # Sync indicator
│   ├── TemplateSelector.js      # Template picker
│   └── UserAvatar.js            # Profile pictures
│
├── lib/
│   └── supabase.js              # Supabase client configuration
│
├── utils/
│   └── networkStatus.js         # Network monitoring
│
├── data/
│   └── suppliers.json           # Fallback supplier data
│
├── scripts/
│   ├── missing-tables.sql       # Database migration
│   └── create-tables-pg.js      # DB setup script
│
├── assets/
│   └── images/                  # App icons & splash
│
├── app.json                     # Expo configuration
├── eas.json                     # EAS Build configuration
├── package.json                 # Dependencies
└── babel.config.js              # Babel configuration
```

---

## Database Schema

### Supabase Tables

#### 1. `suppliers`
Primary table for supplier information.

```sql
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  address TEXT,
  city TEXT,
  products TEXT,
  catalog_title TEXT,
  catalog_url TEXT,
  price TEXT,
  moq TEXT,
  export_notes TEXT,
  comments TEXT,
  logo_url TEXT,
  verified BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  owner_rating INTEGER,
  owner_rating_notes TEXT,
  external_rating DECIMAL(3,2),
  category_id UUID REFERENCES categories(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 2. `categories`
Supplier categories with icons.

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon_name TEXT,
  icon_type TEXT DEFAULT 'ionicon',
  icon_color TEXT DEFAULT '#007AFF',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 3. `deals`
Sales pipeline and deal tracking.

```sql
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  stage TEXT DEFAULT 'lead',           -- lead, qualified, proposal, negotiation, won, lost
  estimated_value DECIMAL(15,2),
  currency TEXT DEFAULT 'USD',
  probability INTEGER DEFAULT 50,
  expected_close_date DATE,
  supplier_id UUID REFERENCES suppliers(id),
  assigned_to UUID REFERENCES profiles(id),
  is_won BOOLEAN DEFAULT false,
  won_date DATE,
  lost_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 4. `projects`
Construction project management.

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active',        -- active, on_hold, completed, cancelled
  start_date DATE,
  end_date DATE,
  budget DECIMAL(15,2),
  location TEXT,
  client_name TEXT,
  client_contact TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 5. `project_bom_items`
Bill of Materials for projects.

```sql
CREATE TABLE project_bom_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  description TEXT,
  quantity DECIMAL(10,2) NOT NULL,
  unit TEXT DEFAULT 'pieces',
  unit_price DECIMAL(15,2),
  total_price DECIMAL(15,2),
  supplier_id UUID REFERENCES suppliers(id),
  status TEXT DEFAULT 'pending',       -- pending, ordered, received
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 6. `quotes`
Supplier quotes management.

```sql
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID REFERENCES deals(id),
  supplier_id UUID REFERENCES suppliers(id),
  quote_number TEXT,
  quote_date DATE DEFAULT CURRENT_DATE,
  valid_until DATE,
  items JSONB DEFAULT '[]',            -- Array of line items
  subtotal DECIMAL(15,2) DEFAULT 0,
  tax DECIMAL(15,2) DEFAULT 0,
  total DECIMAL(15,2) DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending',       -- pending, accepted, rejected, expired
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 7. `tasks`
Task and to-do management.

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending',       -- pending, in_progress, completed
  priority TEXT DEFAULT 'medium',      -- low, medium, high
  due_date DATE,
  completed_at TIMESTAMPTZ,
  deal_id UUID REFERENCES deals(id),
  project_id UUID REFERENCES projects(id),
  supplier_id UUID REFERENCES suppliers(id),
  assigned_to UUID REFERENCES profiles(id),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 8. `inventory`
Inventory and stock management.

```sql
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'Other',
  sku TEXT,
  unit TEXT DEFAULT 'pieces',
  quantity DECIMAL(10,2) DEFAULT 0,
  min_quantity DECIMAL(10,2) DEFAULT 10,
  unit_price DECIMAL(15,2) DEFAULT 0,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 9. `stock_movements`
Inventory transaction history.

```sql
CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL,         -- in, out, adjustment
  quantity DECIMAL(10,2) NOT NULL,
  reference_type TEXT,                 -- project, deal, manual
  reference_id UUID,
  notes TEXT,
  performed_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 10. `documents`
File and document management.

```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_url TEXT,
  file_path TEXT,
  file_type TEXT,
  file_size BIGINT,
  category TEXT DEFAULT 'other',       -- quote, invoice, contract, catalog, photo, other
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  quote_id UUID REFERENCES quotes(id) ON DELETE CASCADE,
  notes TEXT,
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 11. `profiles`
User profiles and team members.

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  role TEXT DEFAULT 'viewer',          -- owner, admin, manager, procurement, viewer
  is_active BOOLEAN DEFAULT true,
  deactivated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 12. `team_invitations`
Team invitation management.

```sql
CREATE TABLE team_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  role TEXT DEFAULT 'viewer',
  status TEXT DEFAULT 'pending',       -- pending, accepted, expired
  invited_by UUID REFERENCES profiles(id),
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 13. `activities`
Activity log and audit trail.

```sql
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT,                    -- deal, project, supplier, task, etc.
  entity_id UUID,
  metadata JSONB,
  deal_id UUID REFERENCES deals(id),
  project_id UUID REFERENCES projects(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Row Level Security (RLS)

All tables have RLS enabled with permissive policies for authenticated users:

```sql
ALTER TABLE [table_name] ENABLE ROW LEVEL SECURITY;

CREATE POLICY "[table_name]_all" ON [table_name]
  FOR ALL USING (true) WITH CHECK (true);
```

---

## Core Features

### 1. Supplier Management
- Browse suppliers by category
- View detailed supplier profiles
- Contact information with tap-to-call/email
- Star rating system with history
- Notes and comments per supplier
- Catalog and website links
- Search within categories

### 2. Deal Pipeline (CRM)
- Kanban-style deal stages: Lead → Qualified → Proposal → Negotiation → Won/Lost
- Deal value tracking
- Expected close dates
- Probability percentages
- Assignment to team members
- Related quotes and documents

### 3. Project Management
- Project creation and tracking
- Status management (Active, On Hold, Completed, Cancelled)
- Bill of Materials (BOM) per project
- Budget tracking
- Client information
- Document attachments

### 4. Quote Management
- Create and track supplier quotes
- Multi-line item support
- Quote comparison for same deal
- Status workflow: Pending → Accepted/Rejected
- Validity period tracking
- PDF generation (templates)

### 5. Inventory Management
- Stock level tracking
- Low stock alerts
- Stock movement history
- Multiple units of measure
- SKU management
- Supplier association
- Location tracking

### 6. Task Management
- Task creation and assignment
- Priority levels (High, Medium, Low)
- Due date tracking
- Status workflow: Pending → In Progress → Completed
- Link to deals/projects/suppliers
- Overdue task alerts

### 7. Document Management
- Upload documents and photos
- Category organization
- Link to suppliers, deals, projects, quotes
- Image gallery view
- File size display
- Cloud storage integration

### 8. Team Collaboration
- User roles and permissions
- Team member invitations
- Activity feed
- Task assignment
- Role-based access control

### 9. Notifications
- Push notification support
- In-app notification center
- Unread count badges
- Reminder notifications

### 10. Templates
- Quote templates
- Document templates
- Reusable content blocks

---

## Hooks (Business Logic)

Each hook follows a consistent pattern:
- State management with useState
- AsyncStorage caching for offline support
- Supabase integration with error handling
- CRUD operations
- Computed properties and filters

### `useSuppliers.js`
```javascript
export function useSuppliers() {
  return {
    suppliers,           // Array of all suppliers
    categories,          // Computed category list with counts
    loading,             // Boolean loading state
    refreshing,          // Boolean for pull-to-refresh
    error,               // Error message if any
    getById,             // (id) => supplier object
    getByCategory,       // (categoryName) => suppliers[]
    search,              // (query) => filtered suppliers[]
    searchInCategory,    // (category, query) => suppliers[]
    refresh,             // () => refetch data
  };
}
```

### `useDeals.js`
```javascript
export function useDeals() {
  return {
    deals,               // Array of all deals
    loading,
    refreshing,
    error,
    refresh,
    createDeal,          // (dealData) => { success, data }
    updateDeal,          // (id, updates) => { success }
    deleteDeal,          // (id) => { success }
    getDealsByStage,     // (stage) => deals[]
    totalValue,          // Computed total deal value
    wonDeals,            // Deals where is_won = true
    lostDeals,           // Deals where stage = 'lost'
  };
}
```

### `useProjects.js`
```javascript
export function useProjects() {
  return {
    projects,
    loading,
    refreshing,
    error,
    refresh,
    createProject,       // (projectData) => { success, data }
    updateProject,       // (id, updates) => { success }
    deleteProject,       // (id) => { success }
    getProjectsByStatus, // (status) => projects[]
    activeProjectsCount,
    completedProjectsCount,
  };
}
```

### `useQuotes.js`
```javascript
export function useQuotes(dealId = null) {
  return {
    quotes,              // Optionally filtered by dealId
    loading,
    refreshing,
    error,
    refresh,
    createQuote,         // (quoteData) => { success, data }
    updateQuote,         // (id, updates) => { success }
    deleteQuote,         // (id) => { success }
    acceptQuote,         // (id) => { success }
    rejectQuote,         // (id, reason) => { success }
    getQuotesByStatus,   // (status) => quotes[]
    getQuotesByDeal,     // (dealId) => quotes[]
    getQuotesBySupplier, // (supplierId) => quotes[]
    compareQuotes,       // (dealId) => sorted quotes[]
    metrics,             // { total, pending, accepted, rejected, totalValue, averageValue }
  };
}
```

### `useInventory.js`
```javascript
export function useInventory() {
  return {
    items,               // Array of inventory items
    loading,
    refreshing,
    error,
    refresh,
    createItem,          // (itemData) => { success, data }
    updateItem,          // (id, updates) => { success }
    deleteItem,          // (id) => { success }
    adjustQuantity,      // (id, adjustment, reason) => { success }
    getLowStockItems,    // () => items below min_quantity
    getOutOfStockItems,  // () => items with quantity = 0
    getItemsByCategory,  // (category) => items[]
    getItemsBySupplier,  // (supplierId) => items[]
    getTotalInventoryValue, // () => number
    searchItems,         // (query) => items[]
    categories,          // Predefined inventory categories
    units,               // Available units of measure
  };
}
```

### `useTasks.js`
```javascript
export function useTasks(filters = {}) {
  return {
    tasks,
    loading,
    refreshing,
    error,
    refresh,
    createTask,          // (taskData) => { success, data }
    updateTask,          // (id, updates) => { success }
    deleteTask,          // (id) => { success }
    completeTask,        // (id) => { success }
    assignTask,          // (id, userId) => { success }
    unassignTask,        // (id) => { success }
    setPriority,         // (id, priority) => { success }
    pendingTasks,        // Computed: status = 'pending'
    inProgressTasks,     // Computed: status = 'in_progress'
    completedTasks,      // Computed: status = 'completed'
    overdueTasksCount,
    todayTasks,
    unassignedTasks,
    highPriorityTasks,
    getTasksByAssignee,  // (userId) => tasks[]
    getTasksByProject,   // (projectId) => tasks[]
    getTasksByDeal,      // (dealId) => tasks[]
  };
}
```

### `useDocuments.js`
```javascript
export function useDocuments(filters = {}) {
  return {
    documents,
    loading,
    refreshing,
    uploading,
    refresh,
    pickImage,           // () => asset | null
    takePhoto,           // () => asset | null
    pickDocument,        // () => asset | null
    uploadDocument,      // (file, metadata) => { success, data }
    createDocument,      // (documentData) => { success, data }
    updateDocument,      // (id, updates) => { success }
    deleteDocument,      // (id) => { success }
    getBySupplier,       // (supplierId) => documents[]
    getByDeal,           // (dealId) => documents[]
    getByProject,        // (projectId) => documents[]
    getByQuote,          // (quoteId) => documents[]
    getByCategory,       // (category) => documents[]
    images,              // Computed: image files only
    files,               // Computed: non-image files
  };
}
```

### `useAuth.js`
```javascript
export function useAuth() {
  return {
    user,                // Current Supabase user
    profile,             // User profile from profiles table
    session,             // Current session
    loading,
    initialized,
    isAuthenticated,     // Boolean
    signUp,              // (email, password, fullName) => { success }
    signIn,              // (email, password) => { success }
    signOut,             // () => { success }
    resetPassword,       // (email) => { success }
    updatePassword,      // (newPassword) => { success }
    updateProfile,       // (updates) => { success }
    hasPermission,       // (permission) => boolean
    getRoleDisplayName,  // (role) => string
    USER_ROLES,          // { OWNER, ADMIN, MANAGER, PROCUREMENT, VIEWER }
    ROLE_PERMISSIONS,    // Permission matrix
  };
}
```

### `useBOM.js` (Bill of Materials)
```javascript
export function useBOM(projectId) {
  return {
    bomItems,            // BOM items for project
    loading,
    totalCost,           // Computed total
    addBOMItem,          // (itemData) => { success }
    updateBOMItem,       // (id, updates) => { success }
    deleteBOMItem,       // (id) => { success }
    refresh,
  };
}
```

### `useNotifications.js`
```javascript
export function useNotifications() {
  return {
    notifications,       // Array of notifications
    unreadCount,         // Number of unread
    loading,
    expoPushToken,       // Device push token
    refresh,
    markAsRead,          // (id) => void
    markAllAsRead,       // () => void
    deleteNotification,  // (id) => void
    clearAll,            // () => void
    scheduleReminder,    // (title, body, date) => void
  };
}
```

### `useTeam.js`
```javascript
export function useTeam() {
  return {
    members,             // Team members
    activeMembers,       // Active team members
    loading,
    refreshing,
    refresh,
    inviteMember,        // (email, role) => { success }
    updateMemberRole,    // (memberId, newRole) => { success }
    removeMember,        // (memberId) => { success }
    getMemberById,       // (id) => member
    getMembersByRole,    // (role) => members[]
    memberCountsByRole,  // { owner: n, admin: n, ... }
  };
}
```

### `useTheme.js`
```javascript
export function useTheme() {
  return {
    isDark,              // Boolean
    toggleTheme,         // () => void
    colors: {
      primary,
      primaryLight,
      background,
      surface,
      text,
      textSecondary,
      textTertiary,
      border,
      error,
      success,
      warning,
      placeholder,
    },
  };
}
```

---

## Screens/Pages

### Home (`app/index.js`)
- Category grid display
- Search categories
- Navigation to all major sections
- Notification badge
- Pull-to-refresh

### Dashboard (`app/dashboard.js`)
- Overview metrics and KPIs
- Deal pipeline summary
- Project status overview
- Task completion rates
- Low stock alerts

### Deals (`app/deals.js`)
- Deal list with filters
- Create new deal modal
- Stage-based filtering
- Value totals
- Quick actions

### Deal Detail (`app/deal/[id].js`)
- Deal information
- Related quotes
- Task list
- Documents
- Activity history

### Projects (`app/projects.js`)
- Project list with status filters
- Create project
- Budget overview
- Timeline view

### Project Detail (`app/project/[id].js`)
- Project information
- Bill of Materials (BOM)
- Related tasks
- Documents
- Status management

### Inventory (`app/inventory.js`)
- Stock list with categories
- Low stock indicators
- Add new items
- Search and filter
- Stock adjustments

### Quotes (`app/quotes.js`)
- Quote list
- Status filtering
- Quote comparison
- Create from template

### Tasks (`app/tasks.js`)
- Task list with filters
- Priority indicators
- Due date grouping
- Quick complete
- Assignment

### Documents (`app/documents.js`)
- Document grid/list
- Category tabs
- Upload options
- Preview support

### Team (`app/team.js`)
- Team member list
- Role management
- Invite members
- Activity feed

### Settings (`app/settings.js`)
- Theme toggle
- Account settings
- Backup/restore
- About section

---

## Components

### `CategoryCard.js`
Displays a supplier category with icon and count.
```javascript
<CategoryCard
  name="Door and Wall Panels"
  count={15}
  onPress={() => navigateToCategory(name)}
/>
```

### `SupplierRow.js`
List item for supplier display.
```javascript
<SupplierRow
  supplier={supplierObject}
  onPress={() => navigateToSupplier(id)}
/>
```

### `Rating.js`
Star rating input component.
```javascript
<Rating
  value={4}
  onChange={(rating) => setRating(rating)}
  size={24}
/>
```

### `StockLevelIndicator.js`
Visual indicator for inventory levels.
```javascript
<StockLevelIndicator
  current={5}
  minimum={10}
  maximum={100}
/>
```

### `Skeleton.js`
Loading placeholder animations.
```javascript
<Skeleton width={200} height={20} />
```

### `ErrorBoundary.js`
React error boundary for crash handling.
```javascript
<ErrorBoundary onReset={handleReset}>
  <AppContent />
</ErrorBoundary>
```

### `DocumentPicker.js`
File selection with camera/gallery/file options.
```javascript
<DocumentPicker
  onSelect={(file) => handleUpload(file)}
  allowedTypes={['image/*', 'application/pdf']}
/>
```

### `PhotoGallery.js`
Image gallery with lightbox view.
```javascript
<PhotoGallery
  images={imageUrls}
  onImagePress={(index) => openLightbox(index)}
/>
```

---

## Authentication & Authorization

### User Roles
```javascript
const USER_ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MANAGER: 'manager',
  PROCUREMENT: 'procurement',
  VIEWER: 'viewer',
};
```

### Permission Matrix
| Permission | Owner | Admin | Manager | Procurement | Viewer |
|------------|-------|-------|---------|-------------|--------|
| canManageTeam | ✓ | ✓ | ✗ | ✗ | ✗ |
| canManageSettings | ✓ | ✓ | ✗ | ✗ | ✗ |
| canDeleteData | ✓ | ✓ | ✗ | ✗ | ✗ |
| canExport | ✓ | ✓ | ✓ | ✗ | ✗ |
| canCreateDeals | ✓ | ✓ | ✓ | ✓ | ✗ |
| canEditDeals | ✓ | ✓ | ✓ | ✓ | ✗ |
| canCreateProjects | ✓ | ✓ | ✓ | ✗ | ✗ |
| canEditProjects | ✓ | ✓ | ✓ | ✗ | ✗ |
| canManageSuppliers | ✓ | ✓ | ✓ | ✓ | ✗ |
| canManageQuotes | ✓ | ✓ | ✓ | ✓ | ✗ |
| canViewAnalytics | ✓ | ✓ | ✓ | ✗ | ✗ |

### Authentication Flow
1. User signs up/signs in via Supabase Auth
2. Profile is created/fetched from `profiles` table
3. Session stored securely using SecureStore
4. Auth state monitored via `onAuthStateChange`
5. Tokens auto-refreshed by Supabase client

---

## Offline-First Architecture

### Caching Strategy
Every hook implements this pattern:

```javascript
const CACHE_KEY = 'entity_cache_key';

const loadFromCache = async () => {
  const cached = await AsyncStorage.getItem(CACHE_KEY);
  if (cached) {
    setData(JSON.parse(cached));
  }
};

const saveToCache = async (data) => {
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
};

// On mount: Load cache first, then fetch from Supabase
useEffect(() => {
  loadFromCache().then(() => fetchFromSupabase());
}, []);
```

### Error Handling Pattern
```javascript
const { data, error } = await supabase.from('table').select('*');

if (error) {
  // Check for missing table
  if (error.code === 'PGRST205' || error.message?.includes('Could not find')) {
    console.warn('Table not found, using local storage');
    await loadFromCache();
    return;
  }
  throw error;
}

setData(data);
await saveToCache(data);
```

### Local ID Pattern
When Supabase is unavailable, items are saved locally with `local_` prefix:

```javascript
const createItem = async (itemData) => {
  // Remove id if present - let DB generate UUID
  const { id: _, ...supabaseData } = itemData;

  const { data, error } = await supabase
    .from('table')
    .insert([supabaseData])
    .select()
    .single();

  if (error) {
    // Save locally with local_ prefix
    const localItem = {
      id: `local_${Date.now()}`,
      ...supabaseData,
      created_at: new Date().toISOString(),
    };
    const updated = [localItem, ...items];
    setItems(updated);
    await saveToCache(updated);
    return { success: true, data: localItem, local: true };
  }

  return { success: true, data };
};
```

---

## Configuration Files

### `app.json`
```json
{
  "expo": {
    "name": "Gold.Arch Construction (Fixed)",
    "slug": "goldarch-fixed",
    "version": "1.1.0",
    "scheme": "goldarchapp",
    "ios": {
      "bundleIdentifier": "com.goldarch.suppliers.fixed"
    },
    "android": {
      "package": "com.goldarch.suppliers.fixed"
    },
    "extra": {
      "supabaseUrl": "https://[project-id].supabase.co",
      "supabaseAnonKey": "[anon-key]"
    }
  }
}
```

### `eas.json`
```json
{
  "cli": { "version": ">= 5.2.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {}
  }
}
```

### `lib/supabase.js`
```javascript
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;

const ExpoSecureStoreAdapter = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

---

## Key Implementation Patterns

### 1. Hook-Based Architecture
All business logic is encapsulated in custom React hooks, making screens purely presentational.

### 2. Consistent CRUD Pattern
Every entity hook provides:
- `createX(data)` → `{ success, data, error, local? }`
- `updateX(id, updates)` → `{ success, data, error }`
- `deleteX(id)` → `{ success, error }`
- `refresh()` → Refetch from server

### 3. Optimistic Updates
UI updates immediately, then syncs with server:
```javascript
setItems(prev => [newItem, ...prev]);  // Optimistic
await saveToCache(updated);             // Persist locally
const result = await supabase.insert(); // Sync to server
```

### 4. Error Recovery
```javascript
try {
  // Try Supabase
} catch (error) {
  // Fall back to cache
  await loadFromCache();
}
```

### 5. UUID Handling
Never send `local_` IDs to Supabase - always let the database generate UUIDs:
```javascript
const { id: _, ...supabaseData } = inputData;
await supabase.from('table').insert([supabaseData]);
```

---

## Bug Fixes Applied

### 1. UUID Error Fix
**Problem**: Sending `local_` prefixed IDs to Supabase caused `invalid input syntax for type uuid` errors.

**Solution**: Destructure and remove `id` before sending to Supabase:
```javascript
const { id: _, ...supabaseData } = itemData;
```

**Files Fixed**:
- `hooks/useInventory.js`
- `hooks/useBOM.js`
- `hooks/useDeals.js`
- `hooks/useProjects.js`
- `hooks/useTasks.js`
- `hooks/useDocuments.js`

### 2. Notifications Subscription Fix
**Problem**: `Notifications.removeNotificationSubscription is not a function`

**Solution**: Use `.remove()` method on subscription objects:
```javascript
// Before (deprecated)
Notifications.removeNotificationSubscription(subscription);

// After (correct)
subscription.remove();
```

**File Fixed**: `hooks/useNotifications.js`

### 3. Base64 Encoding Fix
**Problem**: `atob()` not available in React Native

**Solution**: Custom Base64 decoder:
```javascript
function base64ToUint8Array(base64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  // ... implementation
}
```

**File Fixed**: `hooks/useDocuments.js`

### 4. Missing Tables Fix
**Problem**: Tables `documents`, `inventory`, `team_invitations`, `stock_movements` didn't exist.

**Solution**: Created SQL migration script and executed via pg package:
```sql
CREATE TABLE IF NOT EXISTS documents (...);
CREATE TABLE IF NOT EXISTS inventory (...);
CREATE TABLE IF NOT EXISTS team_invitations (...);
CREATE TABLE IF NOT EXISTS stock_movements (...);
```

**Files Created**:
- `scripts/missing-tables.sql`
- `scripts/create-tables-pg.js`

### 5. RLS Policy Fix
**Problem**: Row Level Security blocking operations.

**Solution**: Added permissive policies:
```sql
CREATE POLICY "table_all" ON table_name
  FOR ALL USING (true) WITH CHECK (true);
```

---

## Building & Deployment

### Development
```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on specific platform
npx expo start --android
npx expo start --ios
npx expo start --web
```

### Production Build (EAS)
```bash
# Configure EAS
eas build:configure

# Build Android APK
eas build --platform android --profile preview

# Build iOS
eas build --platform ios --profile preview

# Production builds
eas build --platform all --profile production
```

### Environment Setup
1. Create Supabase project
2. Run SQL migrations in Supabase SQL Editor
3. Update `app.json` with Supabase credentials
4. Configure storage bucket for documents

---

## Recreating This Application

To recreate this application from scratch:

1. **Initialize Expo project**:
   ```bash
   npx create-expo-app goldarch-app --template blank
   ```

2. **Install dependencies** (see package.json)

3. **Set up Supabase**:
   - Create project at supabase.com
   - Run SQL schema from Database Schema section
   - Enable RLS with permissive policies
   - Create storage bucket for documents

4. **Create file structure** as outlined in Project Structure

5. **Implement hooks** following patterns in Hooks section

6. **Build screens** using Expo Router file-based routing

7. **Add components** for reusable UI elements

8. **Configure app.json** with your credentials

9. **Test offline functionality** by disabling network

10. **Build for production** using EAS Build

---

## Summary

Gold.Arch is a production-ready, offline-first mobile application for construction supplier management. Key technical decisions:

- **Expo + React Native** for cross-platform development
- **Supabase** for backend (PostgreSQL + Auth + Storage)
- **File-based routing** with Expo Router
- **Hook-based architecture** for clean separation of concerns
- **Offline-first** with AsyncStorage caching
- **Role-based access control** for team features
- **Consistent patterns** across all features

The application handles network failures gracefully, syncs data when online, and provides a native mobile experience for construction professionals managing their supplier relationships.
