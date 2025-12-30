require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function removeDuplicates() {
  console.log('🧹 Removing duplicate suppliers...\n');

  // Get all suppliers
  const { data: suppliers, error } = await supabase
    .from('suppliers')
    .select('id, name, category_id, created_at')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('❌ Error fetching suppliers:', error);
    throw error;
  }

  console.log(`📋 Found ${suppliers.length} total suppliers\n`);

  // Find duplicates (keep the one WITH category_id, or the oldest one)
  const seen = new Map();
  const toDelete = [];

  suppliers.forEach(supplier => {
    const existing = seen.get(supplier.name);

    if (existing) {
      // Duplicate found
      // Keep the one with category_id, or the oldest one
      if (supplier.category_id && !existing.category_id) {
        // Current has category, existing doesn't - delete existing, keep current
        toDelete.push(existing.id);
        seen.set(supplier.name, supplier);
      } else if (!supplier.category_id && existing.category_id) {
        // Existing has category, current doesn't - delete current
        toDelete.push(supplier.id);
      } else {
        // Both have category or both don't - keep oldest (existing)
        toDelete.push(supplier.id);
      }
    } else {
      seen.set(supplier.name, supplier);
    }
  });

  console.log(`🔍 Found ${toDelete.length} duplicates to remove\n`);

  if (toDelete.length === 0) {
    console.log('✅ No duplicates found!');
    return;
  }

  // Delete duplicates in batches
  const batchSize = 50;
  for (let i = 0; i < toDelete.length; i += batchSize) {
    const batch = toDelete.slice(i, i + batchSize);

    const { error: deleteError } = await supabase
      .from('suppliers')
      .delete()
      .in('id', batch);

    if (deleteError) {
      console.error('❌ Error deleting batch:', deleteError);
    } else {
      console.log(`   ✓ Deleted ${Math.min(i + batchSize, toDelete.length)}/${toDelete.length}`);
    }
  }

  console.log('\n✅ Duplicates removed!\n');

  // Show final count
  const { data: final, error: finalError } = await supabase
    .from('suppliers')
    .select('id, category_id');

  if (!finalError) {
    console.log(`📊 Final count: ${final.length} unique suppliers`);

    const withCategory = final.filter(s => s.category_id).length;
    const withoutCategory = final.length - withCategory;

    console.log(`   - With category: ${withCategory}`);
    console.log(`   - Without category: ${withoutCategory}`);
  }

  console.log('');
}

// Run
removeDuplicates()
  .then(() => {
    console.log('✅ Done!');
  })
  .catch(err => {
    console.error('❌ Failed:', err.message);
    process.exit(1);
  });
