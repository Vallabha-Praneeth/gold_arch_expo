# Migration Plan - Google Sheets to Supabase

## 📋 Overview

This document details the technical migration from Google Sheets API to Supabase PostgreSQL, including complete database schema, Row-Level Security (RLS) policies, data migration scripts, and auto-categorization strategy.

**Migration Scope:**
- Existing: 72 suppliers, 6 categories
- New: 200+ suppliers to import
- Target: 300+ suppliers, 10+ categories
- Zero data loss requirement

---

## 🗄️ Complete Database Schema

### Phase 1: Core Tables

#### 1.1 Users & Authentication

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User roles enum
CREATE TYPE user_role AS ENUM ('owner', 'vendor', 'procurement', 'admin');

-- Profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role user_role NOT NULL DEFAULT 'vendor',
  company_name TEXT, -- for vendors
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Owner/Admin can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );
```

#### 1.2 Categories

```sql
-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_name TEXT,
  icon_type TEXT,
  icon_color TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Everyone can read categories (public catalog)
CREATE POLICY "Categories are publicly readable"
  ON categories FOR SELECT
  TO authenticated, anon
  USING (true);

-- Only owner/admin can manage categories
CREATE POLICY "Owner/Admin can manage categories"
  ON categories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );

-- Index
CREATE INDEX idx_categories_slug ON categories(slug);
```

#### 1.3 Suppliers (Enhanced)

```sql
-- Suppliers table
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,

  -- Contact information
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  address TEXT,
  city TEXT,

  -- Business information
  products TEXT,
  catalog_title TEXT,
  catalog_url TEXT,
  comments TEXT,
  price TEXT,
  moq TEXT, -- Minimum Order Quantity
  export_notes TEXT,

  -- New fields for enhanced functionality
  logo_url TEXT,
  verified BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,

  -- Owner rating (only owner can rate)
  owner_rating DECIMAL(3,2) CHECK (owner_rating >= 0 AND owner_rating <= 5),
  owner_rating_notes TEXT,
  owner_rating_date TIMESTAMPTZ,

  -- Aggregated external ratings (from review sites)
  external_rating DECIMAL(3,2),
  external_rating_count INTEGER DEFAULT 0,
  external_rating_source TEXT,
  external_rating_url TEXT,
  external_rating_last_updated TIMESTAMPTZ,

  -- Import metadata
  import_batch TEXT,
  auto_categorized BOOLEAN DEFAULT FALSE,
  auto_categorization_confidence DECIMAL(3,2),

  -- Linked user (if vendor has account)
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

-- Everyone can read suppliers (public catalog)
CREATE POLICY "Suppliers are publicly readable"
  ON suppliers FOR SELECT
  TO authenticated, anon
  USING (true);

-- Only owner/admin can insert/update suppliers
CREATE POLICY "Owner/Admin can manage suppliers"
  ON suppliers FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owner/Admin can update suppliers"
  ON suppliers FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );

-- Vendors can update their own supplier record
CREATE POLICY "Vendors can update own supplier"
  ON suppliers FOR UPDATE
  USING (user_id = auth.uid());

-- Indexes for performance
CREATE INDEX idx_suppliers_category_id ON suppliers(category_id);
CREATE INDEX idx_suppliers_city ON suppliers(city);
CREATE INDEX idx_suppliers_owner_rating ON suppliers(owner_rating);
CREATE INDEX idx_suppliers_external_rating ON suppliers(external_rating);
CREATE INDEX idx_suppliers_user_id ON suppliers(user_id);
CREATE INDEX idx_suppliers_name_search ON suppliers USING gin(to_tsvector('english', name));
```

#### 1.4 Supplier Rating History

```sql
-- Track rating changes over time
CREATE TABLE supplier_rating_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  rating_type TEXT NOT NULL, -- 'owner' or 'external'
  rating DECIMAL(3,2),
  notes TEXT,
  source TEXT,
  rated_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE supplier_rating_history ENABLE ROW LEVEL SECURITY;

-- Everyone can read rating history (transparency)
CREATE POLICY "Rating history is readable"
  ON supplier_rating_history FOR SELECT
  TO authenticated, anon
  USING (true);

-- Only owner can insert owner ratings
CREATE POLICY "Owner can rate suppliers"
  ON supplier_rating_history FOR INSERT
  WITH CHECK (
    rating_type = 'owner' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'owner'
    )
  );

-- Index
CREATE INDEX idx_rating_history_supplier_id ON supplier_rating_history(supplier_id);
CREATE INDEX idx_rating_history_created_at ON supplier_rating_history(created_at DESC);
```

---

### Phase 2: CRM Tables

#### 2.1 Activities (Interaction Tracking)

```sql
-- Activity types
CREATE TYPE activity_type AS ENUM (
  'call', 'email', 'meeting', 'quote_request', 'quote_received',
  'order_placed', 'delivery', 'payment', 'note', 'rating_change'
);

-- Activities table
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,

  activity_type activity_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,

  -- Metadata
  outcome TEXT, -- 'positive', 'neutral', 'negative'
  next_follow_up_date DATE,

  -- Attachments
  attachment_urls TEXT[],

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Users can view activities they created or are related to
CREATE POLICY "Users can view related activities"
  ON activities FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );

-- Users can create activities
CREATE POLICY "Users can create activities"
  ON activities FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Indexes
CREATE INDEX idx_activities_supplier_id ON activities(supplier_id);
CREATE INDEX idx_activities_project_id ON activities(project_id);
CREATE INDEX idx_activities_created_at ON activities(created_at DESC);
```

#### 2.2 Deals (Pipeline Management)

```sql
-- Deal stages
CREATE TYPE deal_stage AS ENUM (
  'inquiry', 'quote_requested', 'quote_received', 'negotiating',
  'po_sent', 'confirmed', 'in_production', 'shipped', 'delivered',
  'completed', 'lost'
);

-- Deals table
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  title TEXT NOT NULL,
  description TEXT,

  stage deal_stage DEFAULT 'inquiry',
  probability INTEGER CHECK (probability >= 0 AND probability <= 100),

  -- Financial
  estimated_value DECIMAL(15,2),
  quoted_value DECIMAL(15,2),
  final_value DECIMAL(15,2),
  currency TEXT DEFAULT 'USD',

  -- Dates
  expected_close_date DATE,
  expected_delivery_date DATE,
  actual_close_date DATE,
  actual_delivery_date DATE,

  -- Status
  is_won BOOLEAN DEFAULT FALSE,
  lost_reason TEXT,

  -- Linked BOM items
  bom_item_ids UUID[],

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

-- Deal owner can manage
CREATE POLICY "Deal owner can manage deals"
  ON deals FOR ALL
  USING (owner_id = auth.uid());

-- Owner/Admin can view all deals
CREATE POLICY "Owner/Admin can view all deals"
  ON deals FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );

-- Indexes
CREATE INDEX idx_deals_supplier_id ON deals(supplier_id);
CREATE INDEX idx_deals_project_id ON deals(project_id);
CREATE INDEX idx_deals_stage ON deals(stage);
CREATE INDEX idx_deals_owner_id ON deals(owner_id);
```

#### 2.3 Quotes

```sql
-- Quote documents
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,

  quote_number TEXT,
  quote_date DATE NOT NULL,
  valid_until DATE,

  -- Line items
  items JSONB,

  subtotal DECIMAL(15,2),
  tax DECIMAL(15,2),
  total DECIMAL(15,2),
  currency TEXT DEFAULT 'USD',

  -- Files
  quote_file_url TEXT,

  -- Status
  status TEXT DEFAULT 'pending', -- pending, accepted, rejected, expired
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

-- Deal owner can manage quotes
CREATE POLICY "Deal owner can manage quotes"
  ON quotes FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM deals
      WHERE deals.id = quotes.deal_id
      AND deals.owner_id = auth.uid()
    )
  );

-- Index
CREATE INDEX idx_quotes_deal_id ON quotes(deal_id);
CREATE INDEX idx_quotes_supplier_id ON quotes(supplier_id);
```

#### 2.4 Tasks

```sql
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,

  -- Associations
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_by UUID REFERENCES profiles(id),

  -- Task details
  priority task_priority DEFAULT 'medium',
  status task_status DEFAULT 'pending',
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,

  -- Reminders
  reminder_sent BOOLEAN DEFAULT FALSE,
  reminder_time TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Users can view tasks assigned to them
CREATE POLICY "Users can view assigned tasks"
  ON tasks FOR SELECT
  USING (
    assigned_to = auth.uid() OR
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );

-- Users can create tasks
CREATE POLICY "Users can create tasks"
  ON tasks FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Users can update their tasks
CREATE POLICY "Users can update their tasks"
  ON tasks FOR UPDATE
  USING (assigned_to = auth.uid() OR created_by = auth.uid());

-- Indexes
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);
```

#### 2.5 Notes (Internal Collaboration)

```sql
-- Internal notes
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,

  -- Associations
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,

  -- Author
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,

  -- Mentions
  mentions UUID[],

  -- Pinned
  is_pinned BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Team members can view notes
CREATE POLICY "Team can view notes"
  ON notes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'procurement')
    ) OR
    auth.uid() = ANY(mentions)
  );

-- Team members can create notes
CREATE POLICY "Team can create notes"
  ON notes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'procurement')
    )
  );

-- Index
CREATE INDEX idx_notes_supplier_id ON notes(supplier_id);
CREATE INDEX idx_notes_project_id ON notes(project_id);
CREATE INDEX idx_notes_deal_id ON notes(deal_id);
```

---

### Phase 3: Project Tables

#### 3.1 Projects

```sql
-- Project status enum
CREATE TYPE project_status AS ENUM ('planning', 'design', 'procurement', 'construction', 'completed', 'on_hold');

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  status project_status DEFAULT 'planning',
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Project details
  location TEXT,
  budget DECIMAL(15,2),
  start_date DATE,
  end_date DATE,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Project owner can manage
CREATE POLICY "Owner can manage own projects"
  ON projects FOR ALL
  USING (owner_id = auth.uid());

-- Users with project_access can view
CREATE POLICY "Users with access can view projects"
  ON projects FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM project_access
      WHERE project_access.project_id = projects.id
      AND project_access.user_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_projects_status ON projects(status);
```

#### 3.2 Project Files

```sql
-- Project files
CREATE TABLE project_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT,
  file_url TEXT NOT NULL,
  file_size BIGINT,
  mime_type TEXT,
  description TEXT,
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE project_files ENABLE ROW LEVEL SECURITY;

-- Project owner can manage files
CREATE POLICY "Project owner can manage files"
  ON project_files FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_files.project_id
      AND projects.owner_id = auth.uid()
    )
  );

-- Users with drawing access can view files
CREATE POLICY "Users with access can view files"
  ON project_files FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM project_access
      JOIN projects ON projects.id = project_access.project_id
      WHERE projects.id = project_files.project_id
      AND project_access.user_id = auth.uid()
      AND project_access.can_view_drawings = true
    )
  );

-- Index
CREATE INDEX idx_project_files_project_id ON project_files(project_id);
```

#### 3.3 Project BOM

```sql
-- Project BOM items
CREATE TABLE project_bom_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,

  -- Item details
  item_name TEXT NOT NULL,
  item_category TEXT,
  description TEXT,
  quantity DECIMAL(10,2),
  unit TEXT,

  -- Supplier association
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,

  -- Pricing
  unit_price DECIMAL(15,2),
  total_price DECIMAL(15,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,

  -- Procurement status
  status TEXT DEFAULT 'pending',
  procurement_notes TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE project_bom_items ENABLE ROW LEVEL SECURITY;

-- Project owner can manage BOM
CREATE POLICY "Project owner can manage BOM"
  ON project_bom_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_bom_items.project_id
      AND projects.owner_id = auth.uid()
    )
  );

-- Users with BOM access can view
CREATE POLICY "Users with BOM access can view BOM"
  ON project_bom_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM project_access
      WHERE project_access.project_id = project_bom_items.project_id
      AND project_access.user_id = auth.uid()
      AND project_access.can_view_bom = true
    )
  );

-- Procurement can update BOM
CREATE POLICY "Procurement can update BOM"
  ON project_bom_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM project_access
      JOIN profiles ON profiles.id = auth.uid()
      WHERE project_access.project_id = project_bom_items.project_id
      AND project_access.user_id = auth.uid()
      AND profiles.role = 'procurement'
    )
  );

-- Indexes
CREATE INDEX idx_project_bom_project_id ON project_bom_items(project_id);
CREATE INDEX idx_project_bom_supplier_id ON project_bom_items(supplier_id);
```

#### 3.4 Project Access Control

```sql
-- Project access
CREATE TABLE project_access (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Access level
  access_level TEXT NOT NULL,

  -- Specific permissions
  can_view_drawings BOOLEAN DEFAULT FALSE,
  can_view_bom BOOLEAN DEFAULT TRUE,
  can_edit BOOLEAN DEFAULT FALSE,

  granted_by UUID REFERENCES profiles(id),
  granted_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(project_id, user_id)
);

-- Enable RLS
ALTER TABLE project_access ENABLE ROW LEVEL SECURITY;

-- Project owner can manage access
CREATE POLICY "Project owner can manage access"
  ON project_access FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_access.project_id
      AND projects.owner_id = auth.uid()
    )
  );

-- Users can view their own access
CREATE POLICY "Users can view own access"
  ON project_access FOR SELECT
  USING (user_id = auth.uid());

-- Indexes
CREATE INDEX idx_project_access_project_id ON project_access(project_id);
CREATE INDEX idx_project_access_user_id ON project_access(user_id);
```

---

### Phase 4: Supporting Tables

#### 4.1 Email Templates

```sql
-- Email templates
CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT,
  variables TEXT[],
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

-- Everyone can view templates
CREATE POLICY "Templates are viewable"
  ON email_templates FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Only owner/admin can create templates
CREATE POLICY "Owner/Admin can manage templates"
  ON email_templates FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );
```

#### 4.2 Import Batches

```sql
-- Import tracking
CREATE TABLE import_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_name TEXT NOT NULL,
  source TEXT,
  total_records INTEGER,
  successful_imports INTEGER,
  failed_imports INTEGER,
  auto_categorized_count INTEGER,
  import_metadata JSONB,
  imported_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE import_batches ENABLE ROW LEVEL SECURITY;

-- Owner/Admin can view import history
CREATE POLICY "Owner/Admin can view import batches"
  ON import_batches FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );
```

---

### Phase 5: Functions & Triggers

```sql
-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at
  BEFORE UPDATE ON suppliers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_bom_items_updated_at
  BEFORE UPDATE ON project_bom_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at
  BEFORE UPDATE ON deals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## 📦 Storage Buckets Configuration

```sql
-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('project-drawings', 'project-drawings', false),
  ('supplier-catalogs', 'supplier-catalogs', true),
  ('supplier-logos', 'supplier-logos', true),
  ('quote-documents', 'quote-documents', false);

-- Storage policies for project drawings (private)
CREATE POLICY "Project owner can upload drawings"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'project-drawings' AND
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id::text = (storage.foldername(name))[1]
      AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users with access can view drawings"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'project-drawings' AND
    EXISTS (
      SELECT 1 FROM project_access
      WHERE project_access.project_id::text = (storage.foldername(name))[1]
      AND project_access.user_id = auth.uid()
      AND project_access.can_view_drawings = true
    )
  );

-- Storage policies for supplier catalogs (public)
CREATE POLICY "Anyone can view supplier catalogs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'supplier-catalogs');

CREATE POLICY "Owner/Admin can upload catalogs"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'supplier-catalogs' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin')
    )
  );

-- Storage policies for supplier logos (public)
CREATE POLICY "Anyone can view supplier logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'supplier-logos');

CREATE POLICY "Owner/Admin/Vendors can upload logos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'supplier-logos' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('owner', 'admin', 'vendor')
    )
  );

-- Storage policies for quote documents (private)
CREATE POLICY "Deal owner can upload quotes"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'quote-documents' AND
    EXISTS (
      SELECT 1 FROM deals
      WHERE deals.id::text = (storage.foldername(name))[1]
      AND deals.owner_id = auth.uid()
    )
  );

CREATE POLICY "Deal owner can view quotes"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'quote-documents' AND
    EXISTS (
      SELECT 1 FROM deals
      WHERE deals.id::text = (storage.foldername(name))[1]
      AND deals.owner_id = auth.uid()
    )
  );
```

---

## 🔄 Data Migration Scripts

### Script 1: Migrate Categories

```javascript
// scripts/migrate-categories.js
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Icon mapping from existing CategoryCard.js
const CATEGORY_ICONS = {
  'Canton Fair': { name: 'store', type: 'MaterialCommunityIcons', color: '#FF9800' },
  'Personal Preferences': { name: 'heart', type: 'FontAwesome5', color: '#E91E63' },
  'Main Doors': { name: 'door-closed', type: 'FontAwesome5', color: '#795548' },
  'Kitchen/Wardrobe Cabinets': { name: 'countertop', type: 'MaterialCommunityIcons', color: '#607D8B' },
  'LED Lighting': { name: 'lightbulb-on', type: 'MaterialCommunityIcons', color: '#FFC107' },
  'Door and Wall Panels': { name: 'door', type: 'MaterialCommunityIcons', color: '#8B4513' },
};

async function migrateCategories() {
  const categories = Object.entries(CATEGORY_ICONS).map(([name, icon], index) => ({
    name,
    slug: name.toLowerCase().replace(/[\s/]+/g, '-'),
    icon_name: icon.name,
    icon_type: icon.type,
    icon_color: icon.color,
    display_order: index,
  }));

  const { data, error } = await supabase
    .from('categories')
    .upsert(categories, { onConflict: 'slug' })
    .select();

  if (error) {
    console.error('Error migrating categories:', error);
    throw error;
  }

  console.log(`✅ Migrated ${data.length} categories`);
  return data;
}

module.exports = { migrateCategories };
```

### Script 2: Migrate Existing Suppliers

```javascript
// scripts/migrate-suppliers.js
const { createClient } = require('@supabase/supabase-js');
const suppliersData = require('../data/suppliers.json');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function cleanPhoneNumber(phone) {
  if (!phone) return null;
  return phone.split('\n')[0].replace(/[^0-9+\-() ]/g, '');
}

function validateEmail(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cleanURL(url) {
  if (!url || url.startsWith('#')) return null;
  if (!url.startsWith('http')) return `https://${url}`;
  return url.split('\n')[0].trim();
}

async function migrateSuppliers() {
  // Get category mapping
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name');

  const categoryIdMap = {};
  categories.forEach(c => {
    categoryIdMap[c.name] = c.id;
  });

  // Transform suppliers
  const suppliers = suppliersData
    .filter(s => s.name && s.name.trim())
    .map(s => ({
      name: s.name.trim(),
      category_id: categoryIdMap[s.category] || null,
      contact_person: s.contactPerson,
      phone: cleanPhoneNumber(s.phone),
      email: validateEmail(s.email) ? s.email : null,
      website: cleanURL(s.website),
      address: s.address,
      city: s.city,
      products: s.products,
      catalog_title: s.catalogTitle,
      catalog_url: cleanURL(s.catalogUrl),
      comments: s.comments,
      price: s.price,
      moq: s.moq,
      export_notes: s.exportNotes,
      import_batch: 'initial-migration',
      auto_categorized: false,
    }));

  const { data, error } = await supabase
    .from('suppliers')
    .insert(suppliers)
    .select();

  if (error) {
    console.error('Error migrating suppliers:', error);
    throw error;
  }

  console.log(`✅ Migrated ${data.length} suppliers`);
  return data;
}

module.exports = { migrateSuppliers };
```

### Script 3: Auto-Categorization (Hybrid Approach)

```javascript
// scripts/auto-categorize.js
const { createClient } = require('@supabase/supabase-js');
const Anthropic = require('@anthropic-ai/sdk');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Keyword-based categorization
const CATEGORY_KEYWORDS = {
  'Main Doors': ['door', 'entrance', 'entry', 'gate', 'security door'],
  'Kitchen/Wardrobe Cabinets': ['kitchen', 'cabinet', 'wardrobe', 'cupboard', 'countertop'],
  'LED Lighting': ['light', 'lighting', 'led', 'lamp', 'chandelier', 'fixture'],
  'Door and Wall Panels': ['panel', 'wall panel', 'decorative panel', 'cladding'],
  'Sanitary': ['bathroom', 'toilet', 'sink', 'faucet', 'shower'],
  'Tiles': ['tile', 'flooring', 'ceramic', 'marble'],
  'Furniture': ['furniture', 'chair', 'table', 'sofa'],
  'Hardware': ['hardware', 'handle', 'hinge', 'lock'],
};

function categorizeByKeywords(supplierName, products) {
  const text = `${supplierName} ${products || ''}`.toLowerCase();

  let bestMatch = null;
  let maxScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        score += 1;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestMatch = category;
    }
  }

  return {
    category: bestMatch,
    confidence: maxScore > 0 ? Math.min(maxScore / 3, 1) : 0,
  };
}

async function categorizeWithLLM(suppliers, existingCategories) {
  const categoryList = existingCategories.map(c => c.name).join(', ');
  const results = [];

  // Process in batches of 20
  for (let i = 0; i < suppliers.length; i += 20) {
    const batch = suppliers.slice(i, i + 20);

    const prompt = `You are categorizing suppliers for a construction project.

Available categories: ${categoryList}

For each supplier below, assign the most appropriate category. If none fit well, use "Uncategorized".

Suppliers:
${batch.map((s, idx) => `${idx+1}. ${s.name} - Products: ${s.products || 'N/A'}`).join('\n')}

Return ONLY a JSON array with this format:
[{"index": 1, "category": "category_name", "confidence": 0.9}, ...]

Confidence should be 0-1 based on how well the supplier fits the category.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const categorizations = JSON.parse(response.content[0].text);
    results.push(...categorizations.map((cat, idx) => ({
      supplier: batch[idx],
      category: cat.category,
      confidence: cat.confidence,
      method: 'llm',
    })));
  }

  return results;
}

async function autoCategorizeSuppliers(csvFilePath) {
  // Read new suppliers from CSV
  const newSuppliers = readCSV(csvFilePath);

  // Get existing categories
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name');

  const categoryIdMap = {};
  categories.forEach(c => {
    categoryIdMap[c.name] = c.id;
  });

  const categorized = [];
  const needsReview = [];

  // Phase 1: Keyword matching
  for (const supplier of newSuppliers) {
    const result = categorizeByKeywords(supplier.name, supplier.products);

    if (result.confidence >= 0.7) {
      categorized.push({
        ...supplier,
        category: result.category,
        confidence: result.confidence,
        method: 'keyword',
      });
    } else {
      needsReview.push(supplier);
    }
  }

  console.log(`✅ Keyword-matched: ${categorized.length} suppliers`);
  console.log(`⚠️  Needs review: ${needsReview.length} suppliers`);

  // Phase 2: LLM for uncertain matches
  if (needsReview.length > 0) {
    console.log('🤖 Using LLM for uncertain matches...');
    const llmResults = await categorizeWithLLM(needsReview, categories);
    categorized.push(...llmResults);
  }

  // Insert suppliers
  const suppliersToInsert = categorized.map(s => ({
    name: s.name || s.supplier?.name,
    category_id: categoryIdMap[s.category] || null,
    products: s.products,
    phone: s.phone,
    email: s.email,
    website: s.website,
    address: s.address,
    city: s.city,
    import_batch: 'auto-import-' + Date.now(),
    auto_categorized: true,
    auto_categorization_confidence: s.confidence,
  }));

  const { data, error } = await supabase
    .from('suppliers')
    .insert(suppliersToInsert)
    .select();

  if (error) {
    console.error('Error inserting suppliers:', error);
    throw error;
  }

  console.log(`✅ Imported ${data.length} new suppliers`);

  // Log import batch
  await supabase.from('import_batches').insert({
    batch_name: 'Auto-categorized import',
    source: 'csv',
    total_records: newSuppliers.length,
    successful_imports: data.length,
    failed_imports: newSuppliers.length - data.length,
    auto_categorized_count: categorized.length,
  });

  return data;
}

module.exports = { autoCategorizeSuppliers };
```

### Script 4: Main Migration Runner

```javascript
// scripts/run-migration.js
const { migrateCategories } = require('./migrate-categories');
const { migrateSuppliers } = require('./migrate-suppliers');
const { autoCategorizeSuppliers } = require('./auto-categorize');

async function runFullMigration() {
  console.log('🚀 Starting full migration...\n');

  try {
    // Step 1: Migrate categories
    console.log('📂 Step 1: Migrating categories...');
    await migrateCategories();
    console.log('');

    // Step 2: Migrate existing suppliers
    console.log('👥 Step 2: Migrating existing suppliers...');
    await migrateSuppliers();
    console.log('');

    // Step 3: Import and auto-categorize new suppliers
    console.log('🆕 Step 3: Importing new suppliers...');
    const newSuppliersFile = process.argv[2] || './data/new-suppliers.csv';
    await autoCategorizeSuppliers(newSuppliersFile);
    console.log('');

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  runFullMigration();
}

module.exports = { runFullMigration };
```

---

## 🧪 Testing Migration

### Pre-Migration Checklist

- [ ] Backup existing `suppliers.json` file
- [ ] Set up Supabase project
- [ ] Configure environment variables
- [ ] Test database connection
- [ ] Verify RLS policies in Supabase dashboard

### Post-Migration Verification

```javascript
// scripts/verify-migration.js
async function verifyMigration() {
  // Count records
  const { count: supplierCount } = await supabase
    .from('suppliers')
    .select('*', { count: 'exact', head: true });

  const { count: categoryCount } = await supabase
    .from('categories')
    .select('*', { count: 'exact', head: true });

  console.log(`Suppliers: ${supplierCount}`);
  console.log(`Categories: ${categoryCount}`);

  // Check for orphaned suppliers
  const { data: orphaned } = await supabase
    .from('suppliers')
    .select('id, name')
    .is('category_id', null);

  if (orphaned.length > 0) {
    console.warn(`⚠️  ${orphaned.length} suppliers without category`);
  }

  // Check data quality
  const { data: noPhone } = await supabase
    .from('suppliers')
    .select('id, name')
    .is('phone', null);

  console.log(`Suppliers without phone: ${noPhone.length}`);

  // Test RLS policies
  console.log('\nTesting RLS policies...');
  // TODO: Add RLS tests
}
```

---

## 📊 Migration Metrics

### Success Criteria

- ✅ 100% of existing suppliers migrated
- ✅ >70% of new suppliers auto-categorized
- ✅ <5% data validation errors
- ✅ All RLS policies working
- ✅ Storage buckets accessible
- ✅ Zero data loss

### Expected Import Times

- Categories: <5 seconds
- Existing 72 suppliers: <30 seconds
- New 200+ suppliers: 2-5 minutes (with LLM)
- Total migration: <10 minutes

---

## 🔐 Environment Variables

```bash
# .env.local
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
ANTHROPIC_API_KEY=your-anthropic-key  # Optional, for LLM categorization
```

---

## 📝 Notes

- Always use service role key for migration scripts (bypasses RLS)
- Never commit service role key to version control
- Test migration on staging environment first
- Keep original `suppliers.json` as backup
- Monitor Supabase dashboard during migration

---

**Next:** See [CRM Features](./crm-features.md) for feature implementation details.
