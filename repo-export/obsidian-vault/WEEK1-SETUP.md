# Week 1 Setup - Complete Guide

## ✅ What's Done:
- [x] Supabase project created
- [x] Environment variables configured
- [x] Dependencies installed
- [x] Migration scripts created

## 📋 Next Steps:

### Step 1: Run Database Schema

1. **Open Supabase Dashboard**: https://supabase.com/dashboard
2. **Select your project**: goldarch-suppliers
3. **Click "SQL Editor"** in left sidebar
4. **Click "New Query"**
5. **Open file**: `supabase-schema.sql` in this project
6. **Copy all content** and paste into SQL Editor
7. **Click "Run"** (or press Cmd/Ctrl + Enter)
8. **Wait ~30 seconds** - you should see "Success" message
9. **Verify**: Go to "Table Editor" - you should see 16 tables

### Step 2: Run Data Migration

Now migrate your existing 72 suppliers and 6 categories:

```bash
# Make sure you're in the project directory
cd /Users/anitavallabha/suppliers-app

# Run the full migration
node scripts/run-migration.js
```

**Expected output:**
```
🚀 Starting full migration to Supabase...
==================================================

STEP 1: Migrating Categories
--------------------------------------------------
📂 Starting category migration...
📋 Preparing to migrate 6 categories:
   - Canton Fair
   - Personal Preferences
   - Main Doors
   - Kitchen/Wardrobe Cabinets
   - LED Lighting
   - Door and Wall Panels
✅ Successfully migrated 6 categories

STEP 2: Migrating Suppliers
--------------------------------------------------
👥 Starting supplier migration...
📋 Found 6 categories in database
📦 Preparing to migrate 72 suppliers
   - With phone: XX
   - With email: XX
   - With website: XX
✅ Successfully migrated 72 suppliers

📊 Suppliers by category:
   - Canton Fair: XX suppliers
   - Personal Preferences: XX suppliers
   - Main Doors: XX suppliers
   ...

==================================================
✅ MIGRATION COMPLETED SUCCESSFULLY!
==================================================
```

### Step 3: Verify Migration

Check in Supabase Dashboard:

1. **Go to**: "Table Editor"
2. **Click "categories"** - should see 6 rows
3. **Click "suppliers"** - should see 72 rows
4. **Check data looks correct** (names, cities, categories)

### Step 4: Set Up RLS Policies (Security)

The schema already created the tables. Now we need to enable RLS policies:

1. **Open Supabase Dashboard** → SQL Editor
2. **New Query**
3. **Run this SQL**:

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

-- Public read access for categories and suppliers (for now)
CREATE POLICY "Public can read categories" ON categories FOR SELECT TO anon USING (true);
CREATE POLICY "Public can read suppliers" ON suppliers FOR SELECT TO anon USING (true);
```

4. **Click Run**

### Step 5: Test Connection

Create a test script to verify everything works:

```bash
# Create test file
node -e "
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

(async () => {
  const { data, error } = await supabase.from('suppliers').select('count');
  if (error) {
    console.error('❌ Error:', error);
  } else {
    console.log('✅ Connection successful!');
    console.log('📊 Suppliers in database:', data[0].count);
  }
})();
"
```

---

## ⚠️ Troubleshooting

### Error: "Missing Supabase credentials"
- Check `.env.local` file exists
- Verify SUPABASE_URL and keys are set correctly
- No quotes around values needed

### Error: "relation does not exist"
- Database schema wasn't run
- Go back to Step 1 and run `supabase-schema.sql`

### Error: "permission denied"
- RLS policies not set up
- Run Step 4 SQL to enable public read access

### Migration shows 0 suppliers
- Check `data/suppliers.json` exists
- Verify file contains valid JSON
- Check file path in migrate-suppliers.js

---

## 🎉 Week 1 Complete Checklist

- [ ] Supabase project created
- [ ] Database schema executed (16 tables created)
- [ ] Environment variables set
- [ ] Migration script run successfully
- [ ] 6 categories migrated
- [ ] 72 suppliers migrated
- [ ] Data verified in Supabase dashboard
- [ ] RLS policies enabled
- [ ] Test connection successful

---

## 📊 What We Have Now:

### Database Tables (16 total):
1. ✅ profiles - User accounts
2. ✅ categories - 6 supplier categories
3. ✅ suppliers - 72 existing suppliers
4. ✅ supplier_rating_history - Rating audit trail
5. ✅ activities - Activity tracking (empty for now)
6. ✅ deals - Deal pipeline (empty for now)
7. ✅ quotes - Quote documents (empty for now)
8. ✅ tasks - Task management (empty for now)
9. ✅ notes - Team notes (empty for now)
10. ✅ projects - Projects (empty for now)
11. ✅ project_files - File uploads (empty for now)
12. ✅ project_bom_items - BOM (empty for now)
13. ✅ project_access - Access control (empty for now)
14. ✅ email_templates - Templates (empty for now)
15. ✅ import_batches - Import tracking (empty for now)

### Current Data:
- **6 Categories** with icons and colors
- **72 Suppliers** from your existing JSON file
- All cleaned and normalized (phone, email, URLs)

---

## 🚀 Next: Week 2

Once Week 1 is complete, we'll:
1. Install Expo dependencies
2. Create Supabase client in app
3. Update useSuppliers hook to use Supabase
4. Test app loads data from Supabase

**Ready for Week 2?** Let me know when Week 1 checklist is done! ✅
