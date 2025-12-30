# Troubleshooting Guide - Gold.Arch Suppliers App

## App Crashes on Launch

### Problem: APK crashes immediately when opened

**Cause:** Using an old build that doesn't have all the features.

**Solution:**
1. Uninstall the old APK from your device
2. Download the latest build (created after Dec 3, 2025)
3. Install the new APK
4. Open the app

**Latest Build:** Check https://expo.dev/accounts/praneeth619/projects/goldarch-construction-app/builds

---

## Testing in Development Mode

If you want to test without waiting for APK builds:

### Option 1: Test in Expo Go (Fastest)

1. Install Expo Go app from Play Store
2. Run on your computer:
   ```bash
   cd /Users/anitavallabha/suppliers-app
   npx expo start
   ```
3. Scan the QR code with Expo Go
4. App opens instantly with all features

### Option 2: Build Development APK

1. Run on your computer:
   ```bash
   cd /Users/anitavallabha/suppliers-app
   eas build --platform android --profile preview
   ```
2. Wait 15-35 minutes
3. Download and install APK

---

## Feature-Specific Issues

### Suppliers Not Loading

**Symptoms:**
- Home screen shows "Loading..."
- Categories don't appear

**Possible Causes:**
1. No internet connection
2. Supabase credentials expired
3. Database connection issue

**Solutions:**
1. Check internet connection
2. Verify `.env.local` file has correct credentials:
   ```bash
   cat .env.local
   ```
3. Test Supabase connection:
   ```bash
   node -e "
   require('dotenv').config({ path: '.env.local' });
   const { createClient } = require('@supabase/supabase-js');
   const supabase = createClient(
     process.env.EXPO_PUBLIC_SUPABASE_URL,
     process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
   );
   (async () => {
     const { data, count, error } = await supabase.from('suppliers').select('*', { count: 'exact' });
     if (error) console.error('Error:', error);
     else console.log('✅ Connected! Suppliers:', count);
   })();
   "
   ```

### Projects or Deals Not Working

**Symptoms:**
- Projects button doesn't work
- Deals button doesn't work
- Screens are blank

**Possible Causes:**
1. Using an old APK build
2. Navigation not set up
3. Missing database tables

**Solutions:**
1. **Use the latest build** (Dec 3 or later)
2. Test in Expo Go first to verify features work
3. Check database has these tables:
   - `projects`
   - `project_bom_items`
   - `deals`
   - `activities`

### Images/Logos Not Uploading

**Symptoms:**
- Upload button doesn't work
- Photos don't appear

**Possible Causes:**
1. Storage bucket not configured
2. Permissions not granted
3. expo-image-picker plugin missing

**Solutions:**
1. Verify storage bucket exists:
   - Go to Supabase dashboard
   - Navigate to Storage
   - Check for `supplier-assets` bucket
2. Check app.json has plugin:
   ```json
   "plugins": [
     [
       "expo-image-picker",
       {
         "photosPermission": "The app accesses your photos to let you upload supplier logos."
       }
     ]
   ]
   ```
3. Rebuild APK if plugin was added recently

### Data Not Persisting

**Symptoms:**
- Data disappears after closing app
- Changes don't save

**Possible Causes:**
1. Not connected to Supabase
2. RLS (Row Level Security) blocking writes
3. Database permissions issue

**Solutions:**
1. Check if you're in offline mode (banner at top)
2. Try pull-to-refresh to sync with server
3. Check Supabase RLS policies are disabled or allow anonymous access

---

## Build Issues

### Build Fails with "Plugin not found"

**Solution:**
```bash
npm install expo-image-picker
eas build --platform android --profile preview
```

### Build Takes Too Long

**Expected Times:**
- Free tier: 15-35 minutes total
- Paid tier: 5-10 minutes total

If longer than 1 hour:
1. Check build status: https://expo.dev/accounts/praneeth619/projects/goldarch-construction-app/builds
2. Cancel and restart:
   ```bash
   eas build:cancel
   eas build --platform android --profile preview
   ```

### "Build Queued" for Long Time

**Cause:** Free tier queue is busy.

**Solutions:**
1. Wait (normal on free tier)
2. Upgrade to paid plan for priority queue
3. Test in Expo Go while waiting

---

## Performance Issues

### App is Slow

**Possible Causes:**
1. Too many suppliers loaded at once
2. Poor internet connection
3. Large images/logos

**Solutions:**
1. Use search/filters to reduce displayed items
2. Switch to WiFi if on mobile data
3. Optimize images before uploading (compress to <500KB)

### App Uses Too Much Data

**Solution:**
- Enable offline mode: Data is cached for 24 hours
- Only refresh when needed (pull-to-refresh)

---

## Common Error Messages

### "Error fetching suppliers"

**Meaning:** Can't connect to Supabase.

**Solution:**
1. Check internet connection
2. Verify Supabase credentials
3. App will use cached data automatically

### "Failed to add item"

**Meaning:** Database write failed.

**Solution:**
1. Check internet connection
2. Verify you have write permissions
3. Try again after a few seconds

### "Project not found"

**Meaning:** Project was deleted or doesn't exist.

**Solution:**
1. Go back to Projects list
2. Refresh the list
3. If project exists, try tapping it again

---

## Developer Mode Issues

### Metro Bundler Errors

**Error:** "Unable to resolve module"

**Solution:**
```bash
npm install
npx expo start --clear
```

**Error:** "Port 8081 already in use"

**Solution:**
```bash
# Kill existing Metro process
killall -9 node
npx expo start
```

### TypeScript Errors

The app is JavaScript-only. If you see TypeScript errors:
1. Ignore them (they're warnings from dependencies)
2. Or install TypeScript:
   ```bash
   npm install --save-dev typescript @types/react @types/react-native
   ```

---

## Getting Help

### Check Logs

In Expo Go:
1. Shake device
2. Tap "Show Dev Menu"
3. Tap "Show Performance Monitor"

In APK:
- Logs are not accessible without debugging
- Use Expo Go for debugging

### Report Issue

If you find a bug:
1. Note which screen you're on
2. Note what you were trying to do
3. Note any error messages
4. Test in Expo Go to see if it reproduces
5. Create an issue with details

### Useful Commands

```bash
# Start development server
npx expo start

# Clear cache and restart
npx expo start --clear

# Check for issues
npx expo-doctor

# Build new APK
eas build --platform android --profile preview

# Check build status
eas build:list

# View specific build
eas build:view [BUILD-ID]
```

---

## Known Limitations

1. **No user authentication** - Anyone can edit any data
2. **No offline editing** - Changes require internet
3. **No push notifications** - No reminders for follow-ups
4. **No file attachments** - Only images for supplier logos
5. **No export/reports** - Data is in database only

These are planned for future phases (see PROJECT-STATUS.md).

---

## Status Pages

- **Expo Status:** https://status.expo.dev
- **Supabase Status:** https://status.supabase.com

If both are green and you still have issues, the problem is likely local.

---

**Last Updated:** 2025-12-03
