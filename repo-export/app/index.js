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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text
            style={styles.title}
            accessibilityRole="header"
            accessibilityLabel="Supplier Catalog"
          >
            Supplier Catalog
          </Text>
          {/* Temporarily disabled - uncomment after testing
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => router.push('/projects')}
              accessibilityLabel="Projects"
            >
              <Ionicons name="folder" size={20} color="#007AFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => router.push('/deals')}
              accessibilityLabel="Deals"
            >
              <Ionicons name="briefcase" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>
          */}
        </View>
        {error && (
          <Text style={styles.errorBanner} accessibilityRole="alert">
            Offline mode - showing cached data
          </Text>
        )}
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <Ionicons
            name="search"
            size={20}
            color="#999"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search categories..."
            placeholderTextColor="#999"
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
              color="#999"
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
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Categories
        </Text>
        <Text style={styles.sectionCount}>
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
              tintColor="#007AFF"
              title="Pull to refresh"
              titleColor="#666"
              accessibilityLabel="Pull down to refresh suppliers"
            />
          }
          ListEmptyComponent={
            <View
              style={styles.emptyContainer}
              accessibilityLabel="No categories found"
            >
              <Ionicons name="folder-open-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No categories found</Text>
              <Text style={styles.emptySubtext}>Try a different search term</Text>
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
    paddingTop: 20,
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: -0.5,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF20',
    justifyContent: 'center',
    alignItems: 'center',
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
