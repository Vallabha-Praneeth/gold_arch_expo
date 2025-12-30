require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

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
  console.log('📂 Starting category migration...\n');

  const categories = Object.entries(CATEGORY_ICONS).map(([name, icon], index) => ({
    name,
    slug: name.toLowerCase().replace(/[\s/]+/g, '-'),
    icon_name: icon.name,
    icon_type: icon.type,
    icon_color: icon.color,
    display_order: index,
  }));

  console.log(`📋 Preparing to migrate ${categories.length} categories:`);
  categories.forEach(cat => console.log(`   - ${cat.name}`));
  console.log('');

  const { data, error } = await supabase
    .from('categories')
    .upsert(categories, { onConflict: 'slug' })
    .select();

  if (error) {
    console.error('❌ Error migrating categories:', error);
    throw error;
  }

  console.log(`✅ Successfully migrated ${data.length} categories\n`);
  return data;
}

// Run if called directly
if (require.main === module) {
  migrateCategories()
    .then(() => {
      console.log('🎉 Category migration complete!');
      process.exit(0);
    })
    .catch(err => {
      console.error('💥 Migration failed:', err);
      process.exit(1);
    });
}

module.exports = { migrateCategories };
