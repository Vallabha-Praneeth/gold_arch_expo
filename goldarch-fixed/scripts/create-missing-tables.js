/**
 * Create Missing Tables Script
 * This script creates the missing tables using Supabase's pg_query function
 */

const https = require('https');

const SUPABASE_URL = 'oszfxrubmstdavcehhkn.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zemZ4cnVibXN0ZGF2Y2VoaGtuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDA3MjgwOSwiZXhwIjoyMDc5NjQ4ODA5fQ.HF5keNFFa_Br4H-25lIkkAvm7ubvE90v2Fsipw0awx4';

// SQL for missing tables
const SQL_STATEMENTS = [
  // Documents table
  `CREATE TABLE IF NOT EXISTS documents (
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
    uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`,

  // Inventory table
  `CREATE TABLE IF NOT EXISTS inventory (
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
  )`,

  // Team invitations table
  `CREATE TABLE IF NOT EXISTS team_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    role TEXT DEFAULT 'viewer',
    status TEXT DEFAULT 'pending',
    invited_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    invited_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,

  // Stock movements table
  `CREATE TABLE IF NOT EXISTS stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
    movement_type TEXT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    reference_type TEXT,
    reference_id UUID,
    notes TEXT,
    performed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,

  // Enable RLS
  `ALTER TABLE documents ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE inventory ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE team_invitations ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY`,

  // Create policies for public access
  `CREATE POLICY IF NOT EXISTS "documents_select" ON documents FOR SELECT USING (true)`,
  `CREATE POLICY IF NOT EXISTS "documents_insert" ON documents FOR INSERT WITH CHECK (true)`,
  `CREATE POLICY IF NOT EXISTS "documents_update" ON documents FOR UPDATE USING (true)`,
  `CREATE POLICY IF NOT EXISTS "documents_delete" ON documents FOR DELETE USING (true)`,

  `CREATE POLICY IF NOT EXISTS "inventory_select" ON inventory FOR SELECT USING (true)`,
  `CREATE POLICY IF NOT EXISTS "inventory_insert" ON inventory FOR INSERT WITH CHECK (true)`,
  `CREATE POLICY IF NOT EXISTS "inventory_update" ON inventory FOR UPDATE USING (true)`,
  `CREATE POLICY IF NOT EXISTS "inventory_delete" ON inventory FOR DELETE USING (true)`,

  `CREATE POLICY IF NOT EXISTS "team_invitations_select" ON team_invitations FOR SELECT USING (true)`,
  `CREATE POLICY IF NOT EXISTS "team_invitations_insert" ON team_invitations FOR INSERT WITH CHECK (true)`,
  `CREATE POLICY IF NOT EXISTS "team_invitations_update" ON team_invitations FOR UPDATE USING (true)`,
  `CREATE POLICY IF NOT EXISTS "team_invitations_delete" ON team_invitations FOR DELETE USING (true)`,

  `CREATE POLICY IF NOT EXISTS "stock_movements_select" ON stock_movements FOR SELECT USING (true)`,
  `CREATE POLICY IF NOT EXISTS "stock_movements_insert" ON stock_movements FOR INSERT WITH CHECK (true)`,
  `CREATE POLICY IF NOT EXISTS "stock_movements_update" ON stock_movements FOR UPDATE USING (true)`,
  `CREATE POLICY IF NOT EXISTS "stock_movements_delete" ON stock_movements FOR DELETE USING (true)`,

  // Create indexes
  `CREATE INDEX IF NOT EXISTS idx_documents_supplier_id ON documents(supplier_id)`,
  `CREATE INDEX IF NOT EXISTS idx_documents_deal_id ON documents(deal_id)`,
  `CREATE INDEX IF NOT EXISTS idx_documents_project_id ON documents(project_id)`,
  `CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory(category)`,
  `CREATE INDEX IF NOT EXISTS idx_inventory_supplier_id ON inventory(supplier_id)`,
];

async function executeSQL(sql) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ query: sql });

    const options = {
      hostname: SUPABASE_URL,
      port: 443,
      path: '/rest/v1/rpc/exec_sql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Length': data.length,
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({ success: true, data: body });
        } else {
          resolve({ success: false, error: body, status: res.statusCode });
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.write(data);
    req.end();
  });
}

async function main() {
  console.log('='.repeat(60));
  console.log('Creating Missing Tables via Supabase');
  console.log('='.repeat(60));
  console.log('');
  console.log('Note: This requires a SQL execution function to be set up.');
  console.log('If it fails, run the SQL manually in the Supabase Dashboard.');
  console.log('');

  // Output the SQL that needs to be run
  console.log('='.repeat(60));
  console.log('SQL TO RUN IN SUPABASE DASHBOARD:');
  console.log('='.repeat(60));
  console.log('');

  for (const sql of SQL_STATEMENTS) {
    console.log(sql + ';');
    console.log('');
  }

  console.log('='.repeat(60));
  console.log('Copy the above SQL and run it in:');
  console.log('https://supabase.com/dashboard/project/oszfxrubmstdavcehhkn/sql');
  console.log('='.repeat(60));
}

main().catch(console.error);
