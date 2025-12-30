# UI Enhancements - Design System & Visual Improvements

## 📋 Overview

This document details the complete design system, visual enhancements, and UI/UX improvements that transform the app from functional to premium.

**Design Philosophy:** Modern, clean, accessible, and delightful to use.

---

## 🎨 Design System

### Color Palette

```javascript
// constants/Colors.js

export const Colors = {
  // Primary Brand Colors
  primary: '#007AFF',        // iOS Blue
  primaryDark: '#0051D5',    // Darker blue for pressed states
  primaryLight: '#5AC8FA',   // Light blue for accents

  // Secondary Colors
  success: '#34C759',        // Green
  warning: '#FF9500',        // Orange
  danger: '#FF3B30',         // Red
  info: '#5856D6',           // Purple

  // Neutrals
  black: '#000000',
  darkGray: '#1C1C1E',
  gray: '#8E8E93',
  lightGray: '#C7C7CC',
  extraLightGray: '#E5E5EA',
  offWhite: '#F2F2F7',
  white: '#FFFFFF',

  // Backgrounds
  background: '#F2F2F7',
  cardBackground: '#FFFFFF',
  modalBackground: 'rgba(0, 0, 0, 0.5)',

  // Text
  text: '#1C1C1E',
  textSecondary: '#8E8E93',
  textTertiary: '#C7C7CC',
  textInverse: '#FFFFFF',

  // Category Colors
  categoryDoors: '#795548',
  categoryKitchen: '#607D8B',
  categoryLighting: '#FFC107',
  categoryPanels: '#8B4513',
  categorySanitary: '#2196F3',
  categoryTiles: '#9C27B0',
  categoryFurniture: '#4CAF50',
  categoryHardware: '#455A64',

  // Status Colors
  statusPending: '#FF9500',
  statusInProgress: '#007AFF',
  statusCompleted: '#34C759',
  statusCancelled: '#8E8E93',
  statusOverdue: '#FF3B30',

  // Deal Stage Colors
  stageInquiry: '#8E8E93',
  stageQuoteRequested: '#FF9500',
  stageQuoteReceived: '#30B0C7',
  stageNegotiating: '#5856D6',
  stagePOSent: '#007AFF',
  stageConfirmed: '#32ADE6',
  stageInProduction: '#FF9500',
  stageShipped: '#5AC8FA',
  stageDelivered: '#34C759',
};
```

### Typography System

```javascript
// constants/Typography.js

export const Typography = {
  // Display (Large Headers)
  display: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1,
    lineHeight: 48,
  },

  // Headers
  h1: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.8,
    lineHeight: 41,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  h3: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 28,
  },
  h4: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0,
    lineHeight: 24,
  },
  h5: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0,
    lineHeight: 22,
  },

  // Body Text
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyBold: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyLarge: {
    fontSize: 18,
    fontWeight: '400',
    lineHeight: 24,
    letterSpacing: 0,
  },

  // Small Text
  caption: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: 0,
  },
  captionBold: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
    letterSpacing: 0,
  },

  // Tiny Text
  footnote: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: 0,
  },
  footnoteBold: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0,
  },

  // Buttons
  buttonLarge: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0,
  },
  buttonMedium: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0,
  },
};
```

### Spacing System

```javascript
// constants/Spacing.js

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
};

// Usage example:
// paddingHorizontal: Spacing.xl,  // 20px
// marginBottom: Spacing.md,        // 12px
```

### Border Radius

```javascript
// constants/BorderRadius.js

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999, // Fully rounded (pill shape)
};
```

### Shadows

```javascript
// constants/Shadows.js

export const Shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },

  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },

  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 8,
  },

  xlarge: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.20,
    shadowRadius: 16,
    elevation: 12,
  },
};
```

---

## 🧩 Enhanced Components

### 1. Enhanced Supplier Row

**Features:**
- Avatar with logo or initials
- Verified badge
- Featured star
- Rating stars
- Product tags
- Gradient overlay (optional)

```javascript
// components/SupplierRow.js

import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, BorderRadius } from '../constants';

export default function SupplierRow({ supplier, onPress, showTags = true }) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${supplier.name}, located in ${supplier.city || 'Unknown'}`}
    >
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        {supplier.logoUrl ? (
          <Image source={{ uri: supplier.logoUrl }} style={styles.avatar} />
        ) : (
          <View
            style={[
              styles.avatarPlaceholder,
              { backgroundColor: getColorForName(supplier.name) },
            ]}
          >
            <Text style={styles.avatarText}>{getInitials(supplier.name)}</Text>
          </View>
        )}

        {/* Verified badge */}
        {supplier.verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {supplier.name}
          </Text>

          {/* Featured star */}
          {supplier.featured && (
            <Ionicons name="star" size={14} color={Colors.warning} />
          )}
        </View>

        {/* Location & Rating */}
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={12} color={Colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>
            {supplier.city || 'Unknown'}
          </Text>

          {supplier.ownerRating && (
            <>
              <Text style={styles.separator}>•</Text>
              <Ionicons name="star" size={12} color={Colors.warning} />
              <Text style={styles.rating}>{supplier.ownerRating.toFixed(1)}</Text>
            </>
          )}
        </View>

        {/* Product Tags */}
        {showTags && supplier.products && (
          <View style={styles.tagsRow}>
            {supplier.products
              .split(',')
              .slice(0, 2)
              .map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText} numberOfLines={1}>
                    {tag.trim()}
                  </Text>
                </View>
              ))}
          </View>
        )}
      </View>

      {/* Chevron */}
      <Ionicons name="chevron-forward" size={20} color={Colors.lightGray} />
    </TouchableOpacity>
  );
}

// Helper functions
function getInitials(name) {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

function getColorForName(name) {
  const colors = [
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA07A',
    '#98D8C8',
    '#F7DC6F',
    '#BB8FCE',
    '#85C1E2',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.extraLightGray,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    ...Typography.h5,
    color: Colors.white,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.sm,
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  name: {
    ...Typography.bodyBold,
    color: Colors.text,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  location: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  separator: {
    ...Typography.caption,
    color: Colors.lightGray,
    marginHorizontal: Spacing.xs,
  },
  rating: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginLeft: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  tagText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
  },
});
```

### 2. Enhanced Category Card with Gradient

```javascript
// components/CategoryCard.js

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Typography, Spacing, Shadows, BorderRadius } from '../constants';

export default function CategoryCard({ name, count, onPress, iconConfig }) {
  const gradientColors = getGradientForCategory(name);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`${name} category, ${count} ${count === 1 ? 'supplier' : 'suppliers'}`}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Ionicons name={iconConfig.name} size={28} color="#fff" />
        </View>

        {/* Category Name */}
        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>

        {/* Count Badge */}
        <View style={styles.countBadge}>
          <Text style={styles.count}>{count}</Text>
          <Text style={styles.countLabel}>suppliers</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function getGradientForCategory(categoryName) {
  const gradients = {
    'main doors': ['#795548', '#A1887F'],
    'kitchen': ['#607D8B', '#90A4AE'],
    'led lighting': ['#FFC107', '#FFD54F'],
    'panels': ['#8B4513', '#A0522D'],
    'sanitary': ['#2196F3', '#64B5F6'],
    'tiles': ['#9C27B0', '#BA68C8'],
    'furniture': ['#4CAF50', '#81C784'],
    'hardware': ['#455A64', '#78909C'],
  };

  const key = categoryName.toLowerCase();
  return gradients[key] || ['#007AFF', '#5AC8FA'];
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  gradient: {
    padding: Spacing.lg,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    backdropFilter: 'blur(10px)',
  },
  name: {
    ...Typography.h4,
    color: '#fff',
    textTransform: 'capitalize',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  countBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  count: {
    ...Typography.h5,
    color: '#fff',
    fontWeight: '700',
  },
  countLabel: {
    ...Typography.footnote,
    color: '#fff',
    marginLeft: Spacing.xs,
  },
});
```

### 3. Floating Action Button (FAB)

```javascript
// components/FAB.js

import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, BorderRadius } from '../constants';

export default function FAB({ icon, label, onPress, color = Colors.primary, position = 'bottomRight' }) {
  return (
    <TouchableOpacity
      style={[
        styles.fab,
        { backgroundColor: color },
        position === 'bottomRight' && styles.fabBottomRight,
        position === 'bottomCenter' && styles.fabBottomCenter,
      ]}
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={label || 'Add'}
    >
      <Ionicons name={icon} size={24} color={Colors.white} />
      {label && <Text style={styles.fabLabel}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    ...Shadows.large,
  },
  fabBottomRight: {
    right: Spacing.xl,
    bottom: Spacing.xl,
  },
  fabBottomCenter: {
    left: '50%',
    bottom: Spacing.xl,
    transform: [{ translateX: -50 }],
  },
  fabLabel: {
    ...Typography.buttonMedium,
    color: Colors.white,
    marginLeft: Spacing.sm,
  },
});
```

### 4. Empty State Component

```javascript
// components/EmptyState.js

import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../constants';

export default function EmptyState({
  icon,
  illustration,
  title,
  subtitle,
  actionLabel,
  onAction,
}) {
  return (
    <View style={styles.container}>
      {illustration ? (
        <Image source={illustration} style={styles.illustration} resizeMode="contain" />
      ) : icon ? (
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={64} color={Colors.lightGray} />
        </View>
      ) : null}

      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {onAction && actionLabel && (
        <TouchableOpacity style={styles.actionButton} onPress={onAction}>
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxxxl,
  },
  illustration: {
    width: 200,
    height: 200,
    marginBottom: Spacing.xxl,
  },
  iconContainer: {
    marginBottom: Spacing.xxl,
  },
  title: {
    ...Typography.h3,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
  },
  actionButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  actionLabel: {
    ...Typography.buttonMedium,
    color: Colors.white,
  },
});
```

### 5. Loading Skeleton with Shimmer

```javascript
// components/Skeleton.js

import { View, StyleSheet, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { Colors, BorderRadius } from '../constants';

export function SkeletonBox({ width, height, borderRadius = BorderRadius.md, style }) {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnimation, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnimation, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = shimmerAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 1, 0.3],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width, height, borderRadius, opacity },
        style,
      ]}
    />
  );
}

export function SkeletonSupplierRow() {
  return (
    <View style={styles.supplierRow}>
      <SkeletonBox width={48} height={48} borderRadius={BorderRadius.md} />
      <View style={styles.supplierRowContent}>
        <SkeletonBox width="70%" height={16} />
        <SkeletonBox width="50%" height={14} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

export function SkeletonCategoryCard() {
  return (
    <View style={styles.categoryCard}>
      <SkeletonBox width={50} height={50} borderRadius={BorderRadius.md} />
      <SkeletonBox width="80%" height={16} style={{ marginTop: 12 }} />
      <SkeletonBox width="50%" height={14} style={{ marginTop: 8 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.extraLightGray,
  },
  supplierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  supplierRowContent: {
    flex: 1,
    marginLeft: 12,
  },
  categoryCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: 16,
    marginHorizontal: 4,
    marginBottom: 12,
    flex: 1,
    minHeight: 140,
  },
});
```

---

## 🎬 Animations & Micro-interactions

### Installation

```bash
npm install react-native-reanimated react-native-gesture-handler
npx expo install expo-haptics
```

### 1. Animated List Entrance

```javascript
// components/AnimatedList.js

import Animated, { FadeInRight, FadeInDown, Layout } from 'react-native-reanimated';

export function AnimatedSupplierRow({ supplier, index, onPress }) {
  return (
    <Animated.View
      entering={FadeInRight.delay(index * 50).springify()}
      layout={Layout.springify()}
    >
      <SupplierRow supplier={supplier} onPress={onPress} />
    </Animated.View>
  );
}

export function AnimatedCategoryCard({ category, index, onPress }) {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify()}
      layout={Layout.springify()}
    >
      <CategoryCard {...category} onPress={onPress} />
    </Animated.View>
  );
}
```

### 2. Button Press Feedback

```javascript
// components/Button.js

import { TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Button({ onPress, children, haptic = true, ...props }) {
  const handlePress = () => {
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7} {...props}>
      {children}
    </TouchableOpacity>
  );
}
```

### 3. Pull-to-Refresh Enhancement

```javascript
<FlatList
  data={data}
  renderItem={renderItem}
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={refresh}
      tintColor={Colors.primary}
      title="Syncing..."
      titleColor={Colors.textSecondary}
      colors={[Colors.primary, Colors.success]} // Android
      progressBackgroundColor={Colors.white}
    />
  }
/>
```

---

## 🗂️ Navigation Structure

### Bottom Tab Navigation

```javascript
// app/_layout.js

import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants';

export default function RootLayout() {
  return (
    <AuthProvider>
      <SafeAreaProvider>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: Colors.primary,
            tabBarInactiveTintColor: Colors.gray,
            tabBarStyle: {
              backgroundColor: Colors.white,
              borderTopWidth: 0,
              elevation: 8,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              height: 60,
              paddingBottom: 8,
            },
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
            },
            headerShown: false,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Suppliers',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="business" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="deals"
            options={{
              title: 'Deals',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="trending-up" size={size} color={color} />
              ),
              tabBarBadge: 3, // Active deals count
            }}
          />
          <Tabs.Screen
            name="projects"
            options={{
              title: 'Projects',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="folder-open" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="tasks"
            options={{
              title: 'Tasks',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="checkmark-done-circle" size={size} color={color} />
              ),
              tabBarBadge: 5, // Overdue tasks count
            }}
          />
          <Tabs.Screen
            name="dashboard"
            options={{
              title: 'Analytics',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="bar-chart" size={size} color={color} />
              ),
            }}
          />
        </Tabs>
      </SafeAreaProvider>
    </AuthProvider>
  );
}
```

---

## 🔍 Advanced Search & Filters

```javascript
// components/AdvancedSearch.js

export default function AdvancedSearch({ onSearch, onFilterChange }) {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: null,
    city: null,
    minRating: 0,
    verified: false,
    featured: false,
  });

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={Colors.gray} />
        <TextInput
          style={styles.input}
          placeholder="Search suppliers, products..."
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            onSearch(text, filters);
          }}
        />

        {/* Filter toggle */}
        <TouchableOpacity
          style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons
            name="options"
            size={20}
            color={showFilters ? Colors.primary : Colors.gray}
          />
          {hasActiveFilters(filters) && <View style={styles.filterDot} />}
        </TouchableOpacity>
      </View>

      {/* Expandable filter panel */}
      {showFilters && (
        <View style={styles.filterPanel}>
          <Text style={styles.filterTitle}>Filters</Text>

          {/* Category filter */}
          <FilterSection title="Category">
            <CategoryPicker
              selected={filters.category}
              onSelect={(cat) => updateFilter('category', cat)}
            />
          </FilterSection>

          {/* City filter */}
          <FilterSection title="Location">
            <CityPicker
              selected={filters.city}
              onSelect={(city) => updateFilter('city', city)}
            />
          </FilterSection>

          {/* Rating filter */}
          <FilterSection title="Minimum Rating">
            <RatingSlider
              value={filters.minRating}
              onChange={(val) => updateFilter('minRating', val)}
            />
          </FilterSection>

          {/* Boolean filters */}
          <View style={styles.switchRow}>
            <Text>Verified only</Text>
            <Switch
              value={filters.verified}
              onValueChange={(val) => updateFilter('verified', val)}
              trackColor={{ true: Colors.primary }}
            />
          </View>

          <View style={styles.switchRow}>
            <Text>Featured only</Text>
            <Switch
              value={filters.featured}
              onValueChange={(val) => updateFilter('featured', val)}
              trackColor={{ true: Colors.primary }}
            />
          </View>

          {/* Actions */}
          <View style={styles.filterActions}>
            <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => {
                onFilterChange(filters);
                setShowFilters(false);
              }}
            >
              <Text style={styles.applyText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
```

---

## 📱 Responsive Design

### Breakpoints

```javascript
// constants/Layout.js

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Layout = {
  window: {
    width,
    height,
  },
  isSmallDevice: width < 375,
  isMediumDevice: width >= 375 && width < 768,
  isLargeDevice: width >= 768,
};

// Usage:
// import { Layout } from '../constants';
// if (Layout.isLargeDevice) { /* show 3 columns */ }
```

---

## ♿ Accessibility

### Best Practices

1. **Semantic Labels**
```javascript
<TouchableOpacity
  accessibilityRole="button"
  accessibilityLabel="View supplier details"
  accessibilityHint="Double tap to open"
>
```

2. **Dynamic Font Sizes**
```javascript
import { useAccessibilityInfo } from '@react-native-community/hooks';

const { fontSize } = useAccessibilityInfo();
// Adjust text size based on user preferences
```

3. **Color Contrast**
- Minimum 4.5:1 for normal text
- Minimum 3:1 for large text
- All colors in design system meet WCAG AA standards

4. **Touch Targets**
- Minimum 44x44 points
- Add `hitSlop` for small targets

---

## 🎨 Dark Mode Support (Optional)

```javascript
// hooks/useColorScheme.js

import { useColorScheme } from 'react-native';

export function useThemeColors() {
  const scheme = useColorScheme();

  return scheme === 'dark' ? ColorsDark : ColorsLight;
}

// constants/ColorsDark.js
export const ColorsDark = {
  background: '#000000',
  cardBackground: '#1C1C1E',
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  // ... dark variants
};
```

---

## 📦 Implementation Checklist

### Phase 1: Design System Setup
- [ ] Create constants files (Colors, Typography, Spacing, etc.)
- [ ] Update all existing components to use design system
- [ ] Test on iOS and Android

### Phase 2: Enhanced Components
- [ ] Implement enhanced SupplierRow
- [ ] Implement gradient CategoryCard
- [ ] Create FAB component
- [ ] Create EmptyState component
- [ ] Create Skeleton loaders

### Phase 3: Animations
- [ ] Install react-native-reanimated
- [ ] Add list entrance animations
- [ ] Add button press feedback
- [ ] Add loading states

### Phase 4: Navigation
- [ ] Set up bottom tab navigation
- [ ] Configure tab badges
- [ ] Test navigation flow

### Phase 5: Advanced Features
- [ ] Implement advanced search
- [ ] Add filter panel
- [ ] Test accessibility
- [ ] Optimize performance

---

**Next:** See [Implementation Timeline](./implementation-timeline.md) for week-by-week execution plan.
