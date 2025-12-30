require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const suppliersData = require('../data/suppliers.json');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Map JSON category names to Supabase category names
const categoryMapping = {
  'door and wall panels': 'Door and Wall Panels',
  'personal preference': 'Personal Preferences',
  'canton fair companies': 'Canton Fair',
  'maindoors': 'Main Doors',
  'kitchen_wardrobe cabinets': 'Kitchen/Wardrobe Cabinets',
  'led lighting': 'LED Lighting',
};

async function fixCategories() {
  console.log('🔧 Fixing supplier categories...\n');

  // Get all categories from Supabase
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('id, name');

  if (catError) {
    console.error('❌ Error fetching categories:', catError);
    throw catError;
  }

  console.log(`📋 Found ${categories.length} categories in Supabase:\n`);
  categories.forEach(c => console.log(`   - ${c.name}`));
  console.log('');

  // Create category name to ID map
  const categoryIdMap = {};
  categories.forEach(c => {
    categoryIdMap[c.name] = c.id;
  });

  // Get all suppliers from Supabase
  const { data: suppliers, error: suppError } = await supabase
    .from('suppliers')
    .select('id, name, category_id');

  if (suppError) {
    console.error('❌ Error fetching suppliers:', suppError);
    throw suppError;
  }

  console.log(`👥 Found ${suppliers.length} suppliers in Supabase\n`);

  // Create name to supplier map for matching
  const supplierMap = {};
  suppliers.forEach(s => {
    supplierMap[s.name] = s;
  });

  // Update suppliers with correct category_id
  const updates = [];
  let matched = 0;
  let unmatched = 0;

  suppliersData.forEach(jsonSupplier => {
    const supabaseSupplier = supplierMap[jsonSupplier.name];

    if (!supabaseSupplier) {
      console.log(`⚠️  Supplier not found in Supabase: ${jsonSupplier.name}`);
      unmatched++;
      return;
    }

    const jsonCategory = jsonSupplier.category?.toLowerCase();
    const mappedCategory = categoryMapping[jsonCategory];

    if (mappedCategory && categoryIdMap[mappedCategory]) {
      const categoryId = categoryIdMap[mappedCategory];

      updates.push({
        id: supabaseSupplier.id,
        category_id: categoryId,
      });
      matched++;
    } else {
      console.log(`⚠️  No category mapping for: "${jsonCategory}" (${jsonSupplier.name})`);
      unmatched++;
    }
  });

  console.log(`\n📊 Match summary:`);
  console.log(`   - Matched: ${matched} suppliers`);
  console.log(`   - Unmatched: ${unmatched} suppliers`);
  console.log('');

  if (updates.length === 0) {
    console.log('⚠️  No updates to perform');
    return;
  }

  console.log(`🔄 Updating ${updates.length} suppliers...\n`);

  // Update in batches of 10
  const batchSize = 10;
  for (let i = 0; i < updates.length; i += batchSize) {
    const batch = updates.slice(i, i + batchSize);

    for (const update of batch) {
      const { error } = await supabase
        .from('suppliers')
        .update({ category_id: update.category_id })
        .eq('id', update.id);

      if (error) {
        console.error(`❌ Error updating supplier ${update.id}:`, error);
      }
    }

    console.log(`   ✓ Updated ${Math.min(i + batchSize, updates.length)}/${updates.length}`);
  }

  console.log('\n✅ Category update complete!\n');

  // Show final distribution
  const { data: updatedSuppliers, error: finalError } = await supabase
    .from('suppliers')
    .select('category_id');

  if (finalError) {
    console.error('❌ Error fetching final results:', finalError);
    return;
  }

  const distribution = {};
  updatedSuppliers.forEach(s => {
    const cat = categories.find(c => c.id === s.category_id);
    const catName = cat ? cat.name : 'Uncategorized';
    distribution[catName] = (distribution[catName] || 0) + 1;
  });

  console.log('📊 Final distribution by category:');
  Object.entries(distribution)
    .sort((a, b) => b[1] - a[1])
    .forEach(([name, count]) => {
      console.log(`   - ${name}: ${count} suppliers`);
    });
  console.log('');
}

// Run the fix
fixCategories()
  .then(() => {
    console.log('✅ Done! Your suppliers now have correct categories.');
    console.log('\n📱 Next: Open your app and see the categories!');
  })
  .catch(err => {
    console.error('❌ Failed:', err.message);
    process.exit(1);
  });
