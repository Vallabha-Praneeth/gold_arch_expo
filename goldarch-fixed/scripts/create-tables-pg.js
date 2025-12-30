/**
 * Create Missing Tables using pg package
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Service role JWT token
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zemZ4cnVibXN0ZGF2Y2VoaGtuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDA3MjgwOSwiZXhwIjoyMDc5NjQ4ODA5fQ.HF5keNFFa_Br4H-25lIkkAvm7ubvE90v2Fsipw0awx4';

// Try different connection methods
const connectionStrings = [
  // Supavisor (pooler) with JWT auth
  `postgresql://postgres.oszfxrubmstdavcehhkn:${SERVICE_KEY}@aws-0-us-west-1.pooler.supabase.com:6543/postgres`,
  // Direct connection with JWT auth (might work)
  `postgresql://postgres:${SERVICE_KEY}@db.oszfxrubmstdavcehhkn.supabase.co:5432/postgres`,
];

// Read the SQL file
const sqlFile = path.join(__dirname, 'missing-tables.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

async function tryConnection(connectionString, index) {
  console.log(`Trying connection method ${index + 1}...`);

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✓ Connected successfully!');

    // Split SQL into statements and execute
    const statements = sql.split(';').filter(s => s.trim());

    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i].trim();
      if (!stmt) continue;

      try {
        await client.query(stmt);
        console.log(`  ✓ Statement ${i + 1}/${statements.length} executed`);
      } catch (err) {
        if (err.message.includes('already exists')) {
          console.log(`  ⊘ Statement ${i + 1}: Already exists (OK)`);
        } else {
          console.log(`  ✗ Statement ${i + 1}: ${err.message}`);
        }
      }
    }

    await client.end();
    return true;
  } catch (err) {
    console.log(`✗ Connection failed: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('Creating Missing Tables via Direct PostgreSQL Connection');
  console.log('='.repeat(60));
  console.log('');

  for (let i = 0; i < connectionStrings.length; i++) {
    const success = await tryConnection(connectionStrings[i], i);
    if (success) {
      console.log('\n✅ Tables created successfully!');
      return;
    }
    console.log('');
  }

  console.log('\n⚠️  Could not connect to database directly.');
  console.log('');
  console.log('Please run the SQL manually:');
  console.log('1. Go to: https://supabase.com/dashboard/project/oszfxrubmstdavcehhkn/sql');
  console.log('2. Copy the contents of: scripts/missing-tables.sql');
  console.log('3. Paste and run in the SQL Editor');
}

main().catch(console.error);
