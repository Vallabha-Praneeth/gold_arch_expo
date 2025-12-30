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
  console.log('👥 Starting supplier migration...\n');

  // Get category mapping
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('id, name');

  if (catError) {
    console.error('❌ Error fetching categories:', catError);
    throw catError;
  }

  console.log(`📋 Found ${categories.length} categories in database\n`);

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

  console.log(`📦 Preparing to migrate ${suppliers.length} suppliers`);
  console.log(`   - With phone: ${suppliers.filter(s => s.phone).length}`);
  console.log(`   - With email: ${suppliers.filter(s => s.email).length}`);
  console.log(`   - With website: ${suppliers.filter(s => s.website).length}`);
  console.log('');

  const { data, error } = await supabase
    .from('suppliers')
    .insert(suppliers)
    .select();

  if (error) {
    console.error('❌ Error migrating suppliers:', error);
    throw error;
  }

  console.log(`✅ Successfully migrated ${data.length} suppliers\n`);

  // Summary by category
  const byCat = {};
  data.forEach(s => {
    const cat = categories.find(c => c.id === s.category_id);
    const catName = cat ? cat.name : 'Uncategorized';
    byCat[catName] = (byCat[catName] || 0) + 1;
  });

  console.log('📊 Suppliers by category:');
  Object.entries(byCat).forEach(([cat, count]) => {
    console.log(`   - ${cat}: ${count} suppliers`);
  });
  console.log('');

  return data;
}

// Run if called directly
if (require.main === module) {
  migrateSuppliers()
    .then(() => {
      console.log('🎉 Supplier migration complete!');
      process.exit(0);
    })
    .catch(err => {
      console.error('💥 Migration failed:', err);
      process.exit(1);
    });
}

module.exports = { migrateSuppliers };
