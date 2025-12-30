import { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSuppliers } from '../../hooks/useSuppliers';
import { useTheme } from '../../hooks/useTheme';
import SupplierRow from '../../components/SupplierRow';
import { SkeletonListItem } from '../../components/Skeleton';
import { AnimatedListItem } from '../../components/AnimatedView';
import { AnimatedButton } from '../../components/AnimatedButton';

// Loading skeleton for supplier list
function LoadingSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.skeletonContainer, { backgroundColor: colors.surface }]} accessibilityLabel="Loading suppliers">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
        <SkeletonListItem key={i} showAvatar={false} lines={2} />
      ))}
    </View>
  );
}

export default function CategoryScreen() {
  const router = useRouter();
  const { category } = useLocalSearchParams();
  const { colors } = useTheme();
  const { searchInCategory, loading, refreshing, refresh } = useSuppliers();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name'); // 'name', 'rating', 'city'
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(false);
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);

  const decodedCategory = decodeURIComponent(category || '');

  const suppliers = useMemo(() => {
    let results = searchInCategory(decodedCategory, searchQuery);

    // Apply filters
    if (showVerifiedOnly) {
      results = results.filter(s => s.verified);
    }
    if (showFeaturedOnly) {
      results = results.filter(s => s.featured);
    }
    if (minRating > 0) {
      results = results.filter(s => s.ownerRating && s.ownerRating >= minRating);
    }

    // Apply sorting
    results = [...results].sort((a, b) => {
      if (sortBy === 'rating') {
        const ratingA = a.ownerRating || 0;
        const ratingB = b.ownerRating || 0;
        return ratingB - ratingA; // Highest first
      } else if (sortBy === 'city') {
        return (a.city || '').localeCompare(b.city || '');
      } else { // name
        return a.name.localeCompare(b.name);
      }
    });

    return results;
  }, [decodedCategory, searchQuery, searchInCategory, sortBy, showVerifiedOnly, showFeaturedOnly, minRating]);

  const handleSupplierPress = (supplier) => {
    router.push(`/supplier/${encodeURIComponent(supplier.id)}`);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text
          style={styles.title}
          numberOfLines={1}
          accessibilityRole="header"
        >
          {decodedCategory}
        </Text>
        <Text style={styles.subtitle}>
          {suppliers.length} {suppliers.length === 1 ? 'supplier' : 'suppliers'}
        </Text>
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
            placeholder="Search suppliers by name..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Search suppliers"
            accessibilityHint="Type to filter suppliers by name"
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              accessibilityLabel="Clear search"
              accessibilityRole="button"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter and Sort Row */}
      <View style={styles.filterContainer}>
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, showVerifiedOnly && styles.filterChipActive]}
            onPress={() => setShowVerifiedOnly(!showVerifiedOnly)}
          >
            <Ionicons
              name={showVerifiedOnly ? "checkmark-circle" : "checkmark-circle-outline"}
              size={16}
              color={showVerifiedOnly ? "#34C759" : "#666"}
            />
            <Text style={[styles.filterChipText, showVerifiedOnly && styles.filterChipTextActive]}>
              Verified
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, showFeaturedOnly && styles.filterChipActive]}
            onPress={() => setShowFeaturedOnly(!showFeaturedOnly)}
          >
            <Ionicons
              name={showFeaturedOnly ? "star" : "star-outline"}
              size={16}
              color={showFeaturedOnly ? "#FFB800" : "#666"}
            />
            <Text style={[styles.filterChipText, showFeaturedOnly && styles.filterChipTextActive]}>
              Featured
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, minRating > 0 && styles.filterChipActive]}
            onPress={() => setMinRating(minRating === 4 ? 0 : 4)}
          >
            <Ionicons
              name={minRating > 0 ? "star" : "star-outline"}
              size={16}
              color={minRating > 0 ? "#FFB800" : "#666"}
            />
            <Text style={[styles.filterChipText, minRating > 0 && styles.filterChipTextActive]}>
              4+ Rating
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>Sort:</Text>
          <TouchableOpacity
            style={[styles.sortChip, sortBy === 'name' && styles.sortChipActive]}
            onPress={() => setSortBy('name')}
          >
            <Text style={[styles.sortChipText, sortBy === 'name' && styles.sortChipTextActive]}>Name</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortChip, sortBy === 'rating' && styles.sortChipActive]}
            onPress={() => setSortBy('rating')}
          >
            <Text style={[styles.sortChipText, sortBy === 'rating' && styles.sortChipTextActive]}>Rating</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortChip, sortBy === 'city' && styles.sortChipActive]}
            onPress={() => setSortBy('city')}
          >
            <Text style={[styles.sortChipText, sortBy === 'city' && styles.sortChipTextActive]}>City</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && suppliers.length === 0 ? (
        <LoadingSkeleton />
      ) : (
        <FlatList
          data={suppliers}
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index} staggerDelay={50}>
              <AnimatedButton onPress={() => handleSupplierPress(item)} feedback="none">
                <SupplierRow
                  supplier={item}
                  onPress={() => handleSupplierPress(item)}
                />
              </AnimatedButton>
            </AnimatedListItem>
          )}
          keyExtractor={(item) => item.id}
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
              accessibilityLabel="No suppliers found"
            >
              <Ionicons name="business-outline" size={48} color={colors.icon} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No suppliers found</Text>
              <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>Try a different search term</Text>
            </View>
          }
          accessibilityLabel={`${suppliers.length} suppliers in ${decodedCategory}`}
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
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: '#f8f9fa',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginLeft: -8,
  },
  backText: {
    fontSize: 17,
    color: '#007AFF',
    marginLeft: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    textTransform: 'capitalize',
    marginTop: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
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
  listContent: {
    backgroundColor: '#fff',
    flexGrow: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    marginHorizontal: 0,
    paddingTop: 8,
  },
  // Skeleton styles
  skeletonContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    flex: 1,
    paddingTop: 8,
  },
  skeletonRow: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  skeletonContent: {
    flex: 1,
  },
  skeletonTitle: {
    width: '70%',
    height: 16,
    borderRadius: 4,
    backgroundColor: '#e9ecef',
    marginBottom: 8,
  },
  skeletonSubtitle: {
    width: '40%',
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
  // Filter and Sort styles
  filterContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: '#007AFF10',
    borderColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  filterChipTextActive: {
    color: '#007AFF',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  sortChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  sortChipTextActive: {
    color: '#fff',
  },
});
