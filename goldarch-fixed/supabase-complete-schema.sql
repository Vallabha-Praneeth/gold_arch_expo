-- ============================================
-- Gold.Arch Suppliers App - COMPLETE Database Schema
-- Run this SQL in Supabase SQL Editor to set up ALL tables
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS (Skip if already exist)
-- ============================================

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('owner', 'vendor', 'procurement', 'admin', 'manager', 'viewer');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE project_status AS ENUM ('planning', 'design', 'procurement', 'construction', 'completed', 'on_hold', 'active');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE activity_type AS ENUM ('call', 'email', 'meeting', 'quote_request', 'quote_received', 'order_placed', 'delivery', 'payment', 'note', 'rating_change');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE deal_stage AS ENUM ('inquiry', 'quote_requested', 'quote_received', 'negotiating', 'po_sent', 'confirmed', 'in_production', 'shipped', 'delivered', 'completed', 'lost');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================
-- PROFILES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE,
  full_name TEXT,
  role TEXT DEFAULT 'viewer',
  company_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  deactivated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CATEGORIES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS categories (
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

-- ============================================
-- SUPPLIERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  address TEXT,
  city TEXT,
  products TEXT,
  catalog_title TEXT,
  catalog_url TEXT,
  comments TEXT,
  price TEXT,
  moq TEXT,
  export_notes TEXT,
  logo_url TEXT,
  verified BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  owner_rating DECIMAL(3,2) CHECK (owner_rating >= 0 AND owner_rating <= 5),
  owner_rating_notes TEXT,
  owner_rating_date TIMESTAMPTZ,
  external_rating DECIMAL(3,2),
  external_rating_count INTEGER DEFAULT 0,
  external_rating_source TEXT,
  external_rating_url TEXT,
  external_rating_last_updated TIMESTAMPTZ,
  import_batch TEXT,
  auto_categorized BOOLEAN DEFAULT FALSE,
  auto_categorization_confidence DECIMAL(3,2),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PROJECTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active',
  owner_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  location TEXT,
  budget DECIMAL(15,2),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DEALS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  owner_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  stage TEXT DEFAULT 'inquiry',
  probability INTEGER CHECK (probability >= 0 AND probability <= 100),
  estimated_value DECIMAL(15,2),
  quoted_value DECIMAL(15,2),
  final_value DECIMAL(15,2),
  currency TEXT DEFAULT 'USD',
  expected_close_date DATE,
  expected_delivery_date DATE,
  actual_close_date DATE,
  actual_delivery_date DATE,
  is_won BOOLEAN DEFAULT FALSE,
  lost_reason TEXT,
  bom_item_ids UUID[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- QUOTES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  quote_number TEXT,
  quote_date DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_until DATE,
  items JSONB,
  subtotal DECIMAL(15,2),
  tax DECIMAL(15,2),
  total DECIMAL(15,2),
  currency TEXT DEFAULT 'USD',
  quote_file_url TEXT,
  status TEXT DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TASKS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_by UUID REFERENCES profiles(id),
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'pending',
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  reminder_sent BOOLEAN DEFAULT FALSE,
  reminder_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ACTIVITIES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  outcome TEXT,
  next_follow_up_date DATE,
  attachment_urls TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DOCUMENTS TABLE (MISSING - CRITICAL)
-- ============================================

CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name TEXT NOT NULL,
  file_url TEXT,
  file_path TEXT,
  file_type TEXT,
  file_size BIGINT,
  category TEXT DEFAULT 'other',
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  quote_id UUID REFERENCES quotes(id) ON DELETE CASCADE,
  notes TEXT,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INVENTORY TABLE (MISSING - CRITICAL)
-- ============================================

CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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

-- ============================================
-- PROJECT BOM ITEMS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS project_bom_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  item_category TEXT,
  description TEXT,
  quantity DECIMAL(10,2),
  unit TEXT,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  unit_price DECIMAL(15,2),
  total_price DECIMAL(15,2),
  status TEXT DEFAULT 'pending',
  procurement_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TEAM INVITATIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS team_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  role TEXT DEFAULT 'viewer',
  status TEXT DEFAULT 'pending',
  invited_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NOTES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  mentions UUID[],
  is_pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SUPPLIER RATING HISTORY
-- ============================================

CREATE TABLE IF NOT EXISTS supplier_rating_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  rating_type TEXT NOT NULL,
  rating DECIMAL(3,2),
  notes TEXT,
  source TEXT,
  rated_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STOCK MOVEMENTS TABLE (for inventory tracking)
-- ============================================

CREATE TABLE IF NOT EXISTS stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL, -- 'in', 'out', 'adjustment'
  quantity DECIMAL(10,2) NOT NULL,
  reference_type TEXT, -- 'purchase', 'sale', 'adjustment', 'transfer'
  reference_id UUID,
  notes TEXT,
  performed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_suppliers_category_id ON suppliers(category_id);
CREATE INDEX IF NOT EXISTS idx_suppliers_city ON suppliers(city);
CREATE INDEX IF NOT EXISTS idx_suppliers_name ON suppliers(name);
CREATE INDEX IF NOT EXISTS idx_deals_supplier_id ON deals(supplier_id);
CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_projects_owner_id ON projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_project_bom_project_id ON project_bom_items(project_id);
CREATE INDEX IF NOT EXISTS idx_documents_supplier_id ON documents(supplier_id);
CREATE INDEX IF NOT EXISTS idx_documents_deal_id ON documents(deal_id);
CREATE INDEX IF NOT EXISTS idx_documents_project_id ON documents(project_id);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory(category);
CREATE INDEX IF NOT EXISTS idx_inventory_supplier_id ON inventory(supplier_id);
CREATE INDEX IF NOT EXISTS idx_activities_supplier_id ON activities(supplier_id);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables
DO $$
DECLARE
  t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY['profiles', 'suppliers', 'projects', 'deals', 'quotes', 'tasks', 'documents', 'inventory', 'project_bom_items', 'notes'])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS update_%s_updated_at ON %s', t, t);
    EXECUTE format('CREATE TRIGGER update_%s_updated_at BEFORE UPDATE ON %s FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t, t);
  END LOOP;
END $$;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_bom_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_rating_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

-- Create policies for PUBLIC access (for development - make more restrictive for production)
-- These allow all authenticated users to read/write

-- Categories (public read, authenticated write)
CREATE POLICY IF NOT EXISTS "Categories are viewable by everyone" ON categories FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Categories are editable by authenticated users" ON categories FOR ALL USING (true);

-- Suppliers (public read, authenticated write)
CREATE POLICY IF NOT EXISTS "Suppliers are viewable by everyone" ON suppliers FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Suppliers are editable by authenticated users" ON suppliers FOR ALL USING (true);

-- Projects
CREATE POLICY IF NOT EXISTS "Projects are viewable by everyone" ON projects FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Projects are editable by authenticated users" ON projects FOR ALL USING (true);

-- Deals
CREATE POLICY IF NOT EXISTS "Deals are viewable by everyone" ON deals FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Deals are editable by authenticated users" ON deals FOR ALL USING (true);

-- Quotes
CREATE POLICY IF NOT EXISTS "Quotes are viewable by everyone" ON quotes FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Quotes are editable by authenticated users" ON quotes FOR ALL USING (true);

-- Tasks
CREATE POLICY IF NOT EXISTS "Tasks are viewable by everyone" ON tasks FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Tasks are editable by authenticated users" ON tasks FOR ALL USING (true);

-- Activities
CREATE POLICY IF NOT EXISTS "Activities are viewable by everyone" ON activities FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Activities are editable by authenticated users" ON activities FOR ALL USING (true);

-- Documents
CREATE POLICY IF NOT EXISTS "Documents are viewable by everyone" ON documents FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Documents are editable by authenticated users" ON documents FOR ALL USING (true);

-- Inventory
CREATE POLICY IF NOT EXISTS "Inventory is viewable by everyone" ON inventory FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Inventory is editable by authenticated users" ON inventory FOR ALL USING (true);

-- Project BOM Items
CREATE POLICY IF NOT EXISTS "BOM items are viewable by everyone" ON project_bom_items FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "BOM items are editable by authenticated users" ON project_bom_items FOR ALL USING (true);

-- Profiles
CREATE POLICY IF NOT EXISTS "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Profiles are editable by authenticated users" ON profiles FOR ALL USING (true);

-- Team Invitations
CREATE POLICY IF NOT EXISTS "Team invitations are viewable by everyone" ON team_invitations FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Team invitations are editable by authenticated users" ON team_invitations FOR ALL USING (true);

-- Notes
CREATE POLICY IF NOT EXISTS "Notes are viewable by everyone" ON notes FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Notes are editable by authenticated users" ON notes FOR ALL USING (true);

-- Rating History
CREATE POLICY IF NOT EXISTS "Rating history is viewable by everyone" ON supplier_rating_history FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Rating history is editable by authenticated users" ON supplier_rating_history FOR ALL USING (true);

-- Stock Movements
CREATE POLICY IF NOT EXISTS "Stock movements are viewable by everyone" ON stock_movements FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Stock movements are editable by authenticated users" ON stock_movements FOR ALL USING (true);

-- ============================================
-- STORAGE BUCKET (Run in Supabase Dashboard > Storage)
-- ============================================

-- Note: Create storage bucket manually in Supabase Dashboard:
-- 1. Go to Storage in the Supabase Dashboard
-- 2. Click "New Bucket"
-- 3. Name it "documents"
-- 4. Make it public or configure access policies

-- ============================================
-- SAMPLE DATA (Optional)
-- ============================================

-- Insert sample categories
INSERT INTO categories (name, slug, icon_name, icon_type, icon_color, display_order) VALUES
  ('Flooring', 'flooring', 'layers', 'Ionicons', '#8B4513', 1),
  ('Lighting', 'lighting', 'bulb', 'Ionicons', '#FFD700', 2),
  ('Plumbing', 'plumbing', 'water', 'Ionicons', '#1E90FF', 3),
  ('Electrical', 'electrical', 'flash', 'Ionicons', '#FF4500', 4),
  ('HVAC', 'hvac', 'thermometer', 'Ionicons', '#00CED1', 5),
  ('Roofing', 'roofing', 'home', 'Ionicons', '#696969', 6),
  ('Doors & Windows', 'doors-windows', 'desktop', 'Ionicons', '#8B0000', 7),
  ('Paint & Finishes', 'paint-finishes', 'color-palette', 'Ionicons', '#9370DB', 8),
  ('Landscaping', 'landscaping', 'leaf', 'Ionicons', '#228B22', 9),
  ('Security', 'security', 'shield-checkmark', 'Ionicons', '#2F4F4F', 10)
ON CONFLICT (slug) DO NOTHING;

-- ============================================
-- VERIFICATION
-- ============================================

-- Run this to verify all tables exist:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;
