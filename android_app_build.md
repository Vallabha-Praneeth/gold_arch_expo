# Supplier Catalog App - Build Documentation

## Project Overview
A React Native Expo app for browsing supplier catalogs with data from a Google Sheets API.

---

## App Structure

### Files Created

```
suppliers-app/
├── app/
│   ├── _layout.js              # Root layout with Stack navigation + SafeAreaProvider
│   ├── index.js                # Home Screen - Categories grid
│   ├── category/
│   │   └── [category].js       # Category Screen - Suppliers list
│   └── supplier/
│       └── [id].js             # Supplier Detail Screen
├── components/
│   ├── CategoryCard.js         # Category card with dynamic icons
│   └── SupplierRow.js          # Supplier list row with icons
├── hooks/
│   └── useSuppliers.js         # Data fetching hook with caching & normalization
├── data/
│   └── suppliers.json          # Local fallback data
└── eas.json                    # EAS Build configuration
```

---

## Step-by-Step Build Process

### 1. Initial Setup

Created the core hook for data management with API field normalization:

```javascript
// hooks/useSuppliers.js - Key features:
// - Fetches from Google Sheets API
// - Caches data in AsyncStorage (24-hour expiry)
// - Falls back to local JSON if API fails
// - Normalizes different field names from API vs local data
// - Debug logging for troubleshooting

const CACHE_VERSION = 'v3'; // Increment to clear old cache
const CACHE_KEY = `goldarch_suppliers_cache_${CACHE_VERSION}`;
```

### 2. Data Normalization

The API returns different field names than local JSON. The `normalizeSupplier` function handles both:

| API Field | Local JSON Field | Normalized Field |
|-----------|------------------|------------------|
| `Company Name` | `name` | `name` |
| `sourceSheet` | `category` | `category` |
| `Contact Person` | `contactPerson` | `contactPerson` |
| `Contact Number` | `phone` | `phone` |
| `E-mail` | `email` | `email` |
| `Website` | `website` | `website` |
| `Company address` | `address` | `address` |
| `Cataloge URL` | `catalogUrl` | `catalogUrl` |

**Key normalization logic:**
```javascript
const normalizeSupplier = (supplier) => {
  // Use sourceSheet (Google Sheet tab name) as category
  const category = supplier.category || supplier.sourceSheet || 'Uncategorized';

  // Extract city from address if not provided
  const city = supplier.city || extractCityFromAddress(address);

  // Clean catalog URLs (remove #ERROR! values)
  const catalogUrl = cleanCatalogUrl(rawCatalogUrl);

  // Skip entries without a name
  if (!name || name.trim() === '') return null;
};
```

### 3. Components Created

**CategoryCard.js** - With smart icon matching:
```javascript
const CATEGORY_ICONS = {
  // Supports multiple variations of category names
  'cantonfair': { name: 'store', type: 'MaterialCommunityIcons', color: '#FF9800' },
  'canton fair': { name: 'store', type: 'MaterialCommunityIcons', color: '#FF9800' },
  'personalpreferences': { name: 'heart', type: 'FontAwesome5', color: '#E91E63' },
  'maindoors': { name: 'door-closed', type: 'FontAwesome5', color: '#795548' },
  'kitchen': { name: 'countertop', type: 'MaterialCommunityIcons', color: '#607D8B' },
  'ledlighting': { name: 'lightbulb-on', type: 'MaterialCommunityIcons', color: '#FFC107' },
  // ... plus partial matching for flexibility
};

// Smart matching: exact -> normalized -> partial
function getCategoryIcon(categoryName) {
  const lowerName = categoryName.toLowerCase().trim();
  const normalizedName = lowerName.replace(/[\s_-]+/g, '');
  // Try exact, then normalized, then partial match
}
```

**SupplierRow.js** - With location icon and business icon

### 4. Screens Implemented

- **Home Screen** (`app/index.js`): Search bar + 2-column category grid + pull-to-refresh
- **Category Screen** (`app/category/[category].js`): Filtered supplier list + pull-to-refresh
- **Supplier Detail** (`app/supplier/[id].js`): Full details + action buttons (Call, Email, Website, Catalog)

---

## Obstacles Faced & Solutions

### Obstacle 1: Old TypeScript Files Conflicting
**Problem:** Existing `.tsx` files from Expo template conflicted with new `.js` files.

**Solution:** Removed old files:
```bash
rm -f app/_layout.tsx app/modal.tsx
rm -rf app/\(tabs\)
```

### Obstacle 2: EAS CLI Not Installed
**Problem:** `eas` command not found.

**Solution:**
```bash
npm install -g eas-cli
```

### Obstacle 3: EAS Not Logged In
**Problem:** Build failed - not authenticated.

**Solution:**
```bash
eas login
# Enter Expo credentials
```

### Obstacle 4: EAS Project Not Configured
**Problem:** Interactive prompt needed to create EAS project.

**Solution:** Run interactively in terminal:
```bash
eas build:configure --platform android
# Press Y to create project
```

### Obstacle 5: Missing Android Package Name
**Problem:** Build failed with error: `"android.package" is required`

**Solution:** Added to `app.json`:
```json
"android": {
  "package": "com.goldarch.suppliers",
  ...
}
```

### Obstacle 6: Keystore Generation Required Interactive Mode
**Problem:** Non-interactive build couldn't generate Android keystore.

**Solution:** Run build interactively:
```bash
eas build --platform android --profile preview
# Press Y to generate new keystore (managed by Expo)
```

### Obstacle 7: AsyncStorage Not Installed
**Problem:** Hook used AsyncStorage but package wasn't installed.

**Solution:**
```bash
npx expo install @react-native-async-storage/async-storage
```

### Obstacle 8: Invalid JSON - NaN Values
**Problem:** `suppliers.json` contained `NaN` values which aren't valid JSON, causing parse errors.

**Solution:**
```bash
sed -i '' 's/: NaN/: null/g' data/suppliers.json
```

### Obstacle 9: SafeAreaView Deprecation Warning
**Problem:** `SafeAreaView` from react-native was deprecated.

**Solution:** Updated all screens to use `react-native-safe-area-context`:
```javascript
import { SafeAreaView } from 'react-native-safe-area-context';
// Added SafeAreaProvider in _layout.js
```

### Obstacle 10: Invalid Icon Names
**Problem:** Some icon names like "cabinet" don't exist in MaterialCommunityIcons.

**Solution:** Updated to valid icon names:
```javascript
// Changed 'cabinet' to 'countertop'
// Changed 'lightbulb' to 'lightbulb-on'
```

### Obstacle 11: API Data Field Mismatch
**Problem:** API returned different field names than expected:
- `Company Name` instead of `name`
- `Type of business` instead of `category`
- `Contact Number` instead of `phone`
- `E-mail` instead of `email`

Categories were splitting into 28 different types based on `Type of business`.

**Solution:** Updated normalizer to:
1. Use `sourceSheet` (original Google Sheet tab name) as category
2. Map all API field variations to normalized names
3. Extract city from address
4. Filter out invalid catalog URLs (`#ERROR!`)
5. Skip entries without company names

### Obstacle 12: App Showing Empty Data After First Load
**Problem:** App worked initially but showed empty data after a few minutes.

**Root Cause:**
1. API response was overwriting local data with improperly normalized data
2. Cache was storing malformed data
3. Old cache versions were conflicting

**Solution:**
1. Added cache versioning (`v3`) to clear old corrupted cache
2. Added `clearOldCache()` function to remove previous versions
3. Added validation before saving to cache
4. Added debug logging to trace data flow
5. Wrapped all operations in try/catch with fallbacks

---

## EAS Build Configuration

**eas.json:**
```json
{
  "cli": {
    "version": ">= 3.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

**app.json additions:**
```json
{
  "expo": {
    "android": {
      "package": "com.goldarch.suppliers"
    },
    "extra": {
      "eas": {
        "projectId": "b92f7346-448c-422c-8aa5-f4c0df11eeda"
      }
    }
  }
}
```

---

## Visual & Accessibility Improvements

### Pull-to-Refresh
Added `RefreshControl` to FlatLists on Home and Category screens:
```javascript
<FlatList
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={refresh}
      tintColor="#007AFF"
    />
  }
/>
```

### Loading Skeletons
Replaced "Loading..." text with skeleton placeholders for better UX.

### Accessibility Labels
Added to all interactive elements:
```javascript
<TouchableOpacity
  accessibilityRole="button"
  accessibilityLabel={`${name} category, ${count} suppliers`}
  accessibilityHint="Double tap to view suppliers in this category"
>
```

### Icons
- Search bar: search icon + clear button
- Category cards: dynamic category-specific icons with smart matching
- Supplier rows: business icon + location icon
- Detail fields: person, phone, email, location, etc.
- Action buttons: call, mail, globe, document icons
- Default icon: business icon for unmatched categories

### Typography Improvements
- Larger titles (32px for main, 28px for screens)
- Better font weights (700 for headers)
- Letter spacing (-0.5 for headings)
- Improved line heights

---

## Debug Logging

The hook includes comprehensive logging (only in development):
```javascript
const DEBUG = __DEV__;
const log = (...args) => {
  if (DEBUG) console.log('[useSuppliers]', ...args);
};

// Logs include:
// - Local JSON load count
// - Sample supplier data
// - Categories computed
// - Cache status
// - API response status
// - Normalization results
```

---

## Build Commands

### Development
```bash
npx expo start        # Normal start
npx expo start -c     # Clear Metro cache and start
```

### Android APK Build (Preview)
```bash
eas build --platform android --profile preview
```

### iOS Build (requires Apple Developer account)
```bash
eas build --platform ios --profile preview
```

### Production Build
```bash
eas build --platform android --profile production
eas build --platform ios --profile production
```

---

## Build Output

First successful build:
```
Build URL: https://expo.dev/accounts/praneeth619/projects/goldarch-construction-app/builds/c10b5e71-da12-44f0-a961-5c7b345f8c76
```

Build time: ~10-20 minutes on EAS free tier

---

## Testing Options

### Android
1. **EAS Build APK**: Download and install directly on device
2. **Expo Go**: Scan QR code from `npx expo start`

### iOS
1. **Expo Go** (free): Install Expo Go from App Store, scan QR code
2. **EAS Build** (paid): Requires Apple Developer account ($99/year)

---

## Dependencies

```json
{
  "dependencies": {
    "@expo/vector-icons": "^15.0.3",
    "@react-native-async-storage/async-storage": "^2.1.2",
    "expo": "~54.0.25",
    "expo-router": "~6.0.15",
    "expo-web-browser": "~15.0.9",
    "react": "19.1.0",
    "react-native": "0.81.5",
    "react-native-safe-area-context": "~5.6.0"
  }
}
```

---

## Key Learnings

1. **API Field Mapping**: Always log and inspect actual API responses - field names may differ
2. **Cache Versioning**: Use versioned cache keys to easily clear corrupted data
3. **Defensive Coding**: Add null guards, try/catch, and fallbacks everywhere
4. **Debug Logging**: Essential for troubleshooting data flow issues
5. **Icon Validation**: Test icon names exist in the icon library before using
6. **SafeAreaView**: Use `react-native-safe-area-context` instead of deprecated RN version
7. **JSON Validation**: Ensure local JSON files don't contain invalid values like `NaN`

---

## Notes

- EAS Build free tier has queue wait times (5-10 min)
- Android builds produce `.apk` files for easy distribution
- Data fetching uses cache-first strategy with 24-hour expiry
- App works offline with local JSON fallback
- All icons from `@expo/vector-icons` (included with Expo)
- Categories are based on Google Sheet tab names (`sourceSheet`)
