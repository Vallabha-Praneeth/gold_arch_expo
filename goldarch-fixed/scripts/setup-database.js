/**
 * Database Setup Script
 * Run this to create all required tables in Supabase
 *
 * Usage: node scripts/setup-database.js
 */

const { createClient } = require('@supabase/supabase-js');

// Supabase credentials
const SUPABASE_URL = 'https://oszfxrubmstdavcehhkn.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zemZ4cnVibXN0ZGF2Y2VoaGtuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDA3MjgwOSwiZXhwIjoyMDc5NjQ4ODA5fQ.HF5keNFFa_Br4H-25lIkkAvm7ubvE90v2Fsipw0awx4';

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function checkTable(tableName) {
  const { data, error } = await supabase.from(tableName).select('id').limit(1);
  if (error && error.code === 'PGRST205') {
    return false; // Table doesn't exist
  }
  return true; // Table exists
}

async function createTableIfNotExists(tableName, insertData) {
  const exists = await checkTable(tableName);
  if (exists) {
    console.log(`✓ Table '${tableName}' already exists`);
    return true;
  }

  console.log(`✗ Table '${tableName}' is MISSING - needs to be created via SQL Editor`);
  return false;
}

async function main() {
  console.log('='.repeat(50));
  console.log('Gold.Arch Suppliers App - Database Check');
  console.log('='.repeat(50));
  console.log('');

  // List of required tables
  const requiredTables = [
    'profiles',
    'categories',
    'suppliers',
    'projects',
    'deals',
    'quotes',
    'tasks',
    'activities',
    'documents',
    'inventory',
    'project_bom_items',
    'team_invitations',
    'notes',
    'supplier_rating_history',
    'stock_movements'
  ];

  console.log('Checking required tables...\n');

  const missingTables = [];

  for (const table of requiredTables) {
    const exists = await checkTable(table);
    if (exists) {
      console.log(`  ✓ ${table}`);
    } else {
      console.log(`  ✗ ${table} (MISSING)`);
      missingTables.push(table);
    }
  }

  console.log('');

  if (missingTables.length === 0) {
    console.log('✅ All tables exist! Database is ready.');
  } else {
    console.log(`⚠️  ${missingTables.length} tables are missing.`);
    console.log('');
    console.log('To create missing tables:');
    console.log('1. Go to Supabase Dashboard: https://supabase.com/dashboard');
    console.log('2. Select your project: oszfxrubmstdavcehhkn');
    console.log('3. Go to SQL Editor');
    console.log('4. Run the SQL from: supabase-complete-schema.sql');
  }

  // Try to add some sample data to existing tables
  console.log('\n' + '='.repeat(50));
  console.log('Attempting to insert sample categories...');
  console.log('='.repeat(50) + '\n');

  const categories = [
    { name: 'Flooring', slug: 'flooring', icon_name: 'layers', icon_type: 'Ionicons', icon_color: '#8B4513', display_order: 1 },
    { name: 'Lighting', slug: 'lighting', icon_name: 'bulb', icon_type: 'Ionicons', icon_color: '#FFD700', display_order: 2 },
    { name: 'Plumbing', slug: 'plumbing', icon_name: 'water', icon_type: 'Ionicons', icon_color: '#1E90FF', display_order: 3 },
    { name: 'Electrical', slug: 'electrical', icon_name: 'flash', icon_type: 'Ionicons', icon_color: '#FF4500', display_order: 4 },
    { name: 'HVAC', slug: 'hvac', icon_name: 'thermometer', icon_type: 'Ionicons', icon_color: '#00CED1', display_order: 5 },
  ];

  const { data, error } = await supabase
    .from('categories')
    .upsert(categories, { onConflict: 'slug' })
    .select();

  if (error) {
    if (error.code === 'PGRST205') {
      console.log('Categories table does not exist yet.');
    } else {
      console.log('Error inserting categories:', error.message);
    }
  } else {
    console.log(`✓ Inserted/updated ${data.length} categories`);
  }

  console.log('\nDone!');
}

main().catch(console.error);
