"use client";

import { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSuppliers } from '../hooks/useSuppliers';
import { useNotifications } from '../hooks/useNotifications';
import { useTheme } from '../hooks/useTheme';
import CategoryCard from '../components/CategoryCard';

// Skeleton loading component
function SkeletonCard() {
  return (
    <View style={styles.skeletonCard} accessible={false}>
      <View style={styles.skeletonIcon} />
      <View style={styles.skeletonTitle} />
      <View style={styles.skeletonSubtitle} />
    </View>
  );
}

function LoadingSkeleton() {
  return (
    <View style={styles.skeletonContainer} accessibilityLabel="Loading categories">
      <View style={styles.row}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
      <View style={styles.row}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
      <View style={styles.row}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { categories, loading, refreshing, refresh, error } = useSuppliers();
  const { unreadCount } = useNotifications();
  const { colors, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return categories;
    }
    const lowerQuery = searchQuery.toLowerCase();
    return categories.filter((cat) =>
      cat.name.toLowerCase().includes(lowerQuery)
    );
  }, [categories, searchQuery]);

  const handleCategoryPress = (categoryName) => {
    router.push(`/category/${encodeURIComponent(categoryName)}`);
  };

  const renderCategory = ({ item }) => {
    return (
      <CategoryCard
        name={item.name}
        count={item.count}
        onPress={() => handleCategoryPress(item.name)}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text
          style={[styles.title, { color: colors.text }]}
          accessibilityRole="header"
          accessibilityLabel="Gold.Arch Dashboard"
        >
          Gold.Arch Dashboard
        </Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/dashboard')}
            accessibilityLabel="Dashboard"
          >
            <Ionicons name="analytics" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/search')}
            accessibilityLabel="Search"
          >
            <Ionicons name="search" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/tasks')}
            accessibilityLabel="Tasks"
          >
            <Ionicons name="checkbox" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/projects')}
            accessibilityLabel="Projects"
          >
            <Ionicons name="folder" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/deals')}
            accessibilityLabel="Deals"
          >
            <Ionicons name="briefcase" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/quotes')}
            accessibilityLabel="Quotes"
          >
            <Ionicons name="document-text" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/templates')}
            accessibilityLabel="Templates"
          >
            <Ionicons name="copy" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/documents')}
            accessibilityLabel="Documents"
          >
            <Ionicons name="folder" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/inventory')}
            accessibilityLabel="Inventory"
          >
            <Ionicons name="cube" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/notifications')}
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications" size={18} color={colors.primary} />
            {unreadCount > 0 && (
              <View style={[styles.notificationBadge, { backgroundColor: colors.error }]}>
                <Text style={styles.notificationBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/team')}
            accessibilityLabel="Team"
          >
            <Ionicons name="people" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/profile')}
            accessibilityLabel="Profile"
          >
            <Ionicons name="person" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/activity')}
            accessibilityLabel="Activity Feed"
          >
            <Ionicons name="pulse" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => router.push('/settings')}
            accessibilityLabel="Settings"
          >
            <Ionicons name="settings" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchWrapper, { backgroundColor: colors.surface }]}>
          <Ionicons
            name="search"
            size={20}
            color={colors.placeholder}
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search categories..."
            placeholderTextColor={colors.placeholder}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Search categories"
            accessibilityHint="Type to filter categories by name"
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Ionicons
              name="close-circle"
              size={20}
              color={colors.placeholder}
              style={styles.clearIcon}
              onPress={() => setSearchQuery('')}
              accessibilityLabel="Clear search"
              accessibilityRole="button"
            />
          )}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text
          style={[styles.sectionTitle, { color: colors.text }]}
          accessibilityRole="header"
        >
          Categories
        </Text>
        <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
          {filteredCategories.length} {filteredCategories.length === 1 ? 'category' : 'categories'}
        </Text>
      </View>

      {loading && categories.length === 0 ? (
        <LoadingSkeleton />
      ) : (
        <FlatList
          data={filteredCategories}
          renderItem={renderCategory}
          keyExtractor={(item) => item.name}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.primary}
              title="Pull to refresh"
              titleColor={colors.textSecondary}
              accessibilityLabel="Pull down to refresh suppliers"
            />
          }
          ListEmptyComponent={
            <View
              style={styles.emptyContainer}
              accessibilityLabel="No categories found"
            >
              <Ionicons name="folder-open-outline" size={48} color={colors.textTertiary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No categories found</Text>
              <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>Try a different search term</Text>
            </View>
          }
          accessibilityLabel={`${filteredCategories.length} categories available`}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: -0.5,
    marginBottom: 12,
    textAlign: 'center',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
    rowGap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF15',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },
  errorBanner: {
    fontSize: 13,
    color: '#f57c00',
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
  },
  clearIcon: {
    padding: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  sectionCount: {
    fontSize: 14,
    color: '#666',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  row: {
    justifyContent: 'space-between',
  },
  // Skeleton styles
  skeletonContainer: {
    paddingHorizontal: 16,
  },
  skeletonCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 4,
    flex: 1,
    minHeight: 120,
  },
  skeletonIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#e9ecef',
    marginBottom: 12,
  },
  skeletonTitle: {
    width: '80%',
    height: 16,
    borderRadius: 4,
    backgroundColor: '#e9ecef',
    marginBottom: 8,
  },
  skeletonSubtitle: {
    width: '50%',
    height: 12,
    borderRadius: 4,
    backgroundColor: '#e9ecef',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});
