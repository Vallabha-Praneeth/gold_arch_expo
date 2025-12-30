require('dotenv').config({ path: '.env.local' });
const { migrateCategories } = require('./migrate-categories');
const { migrateSuppliers } = require('./migrate-suppliers');

async function runFullMigration() {
  console.log('🚀 Starting full migration to Supabase...\n');
  console.log('=' .repeat(50));
  console.log('\n');

  try {
    // Step 1: Migrate categories
    console.log('STEP 1: Migrating Categories');
    console.log('-'.repeat(50));
    await migrateCategories();
    console.log('\n');

    // Step 2: Migrate existing suppliers
    console.log('STEP 2: Migrating Suppliers');
    console.log('-'.repeat(50));
    await migrateSuppliers();
    console.log('\n');

    console.log('=' .repeat(50));
    console.log('✅ MIGRATION COMPLETED SUCCESSFULLY!');
    console.log('=' .repeat(50));
    console.log('\nNext steps:');
    console.log('1. Verify data in Supabase dashboard');
    console.log('2. Run: node scripts/verify-migration.js');
    console.log('3. Test app with new Supabase backend\n');

  } catch (error) {
    console.log('\n');
    console.log('=' .repeat(50));
    console.log('❌ MIGRATION FAILED');
    console.log('=' .repeat(50));
    console.error('\nError:', error.message);
    console.log('\nPlease check:');
    console.log('- Supabase credentials in .env.local');
    console.log('- Database schema has been run in Supabase SQL Editor');
    console.log('- Internet connection is stable\n');
    process.exit(1);
  }
}

// Run migration
runFullMigration();
