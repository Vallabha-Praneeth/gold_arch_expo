# Database Setup Instructions

## Quick Setup (2 minutes)

1. **Open Supabase SQL Editor**:
   - Go to: https://supabase.com/dashboard/project/oszfxrubmstdavcehhkn/sql
   - (Login if needed)

2. **Copy and run this SQL**:

```sql
-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  uploaded_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create inventory table
CREATE TABLE IF NOT EXISTS inventory (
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

-- Create team_invitations table
CREATE TABLE IF NOT EXISTS team_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  role TEXT DEFAULT 'viewer',
  status TEXT DEFAULT 'pending',
  invited_by UUID,
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create stock_movements table
CREATE TABLE IF NOT EXISTS stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  reference_type TEXT,
  reference_id UUID,
  notes TEXT,
  performed_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS and create policies
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "documents_all" ON documents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "inventory_all" ON inventory FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "team_invitations_all" ON team_invitations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "stock_movements_all" ON stock_movements FOR ALL USING (true) WITH CHECK (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_documents_supplier_id ON documents(supplier_id);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory(category);
```

3. **Click "Run"** (or press Cmd+Enter)

4. **Done!** Restart your app and data will now sync to Supabase.

## Optional: Create Storage Bucket

For document uploads to work with cloud storage:

1. Go to: https://supabase.com/dashboard/project/oszfxrubmstdavcehhkn/storage
2. Click "New bucket"
3. Name: `documents`
4. Enable "Public bucket" (or configure policies)
5. Click "Create bucket"

## Verify Setup

Run this in the app directory to verify:
```bash
node scripts/setup-database.js
```

All tables should show ✓ when setup is complete.
