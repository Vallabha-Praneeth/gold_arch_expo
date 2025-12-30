
import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Typography, Spacing } from '../constants';
import { AnimatedSupplierRow, AnimatedCategoryCard } from '../components/AnimatedList';
import FAB from '../components/FAB';
import EmptyState from '../components/EmptyState';

// Mock data - in a real app, this would come from a data hook (e.g., useSuppliers)
import suppliersData from '../data/suppliers.json';

const categories = [
    { name: 'Main Doors', count: 12, iconConfig: { name: 'door-closed' } },
    { name: 'Kitchen', count: 8, iconConfig: { name: 'countertops' } },
    { name: 'LED Lighting', count: 23, iconConfig: { name: 'lightbulb-on' } },
    { name: 'Panels', count: 15, iconConfig: { name: 'view-dashboard-variant' } },
    { name: 'Sanitary', count: 18, iconConfig: { name: 'toilet' } },
  ];

export default function SuppliersScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  const filteredSuppliers = useMemo(() => {
    let result = suppliersData;

    if (selectedCategory) {
      result = result.filter(s => s.category.toLowerCase().includes(selectedCategory.toLowerCase()));
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        s =>
          s.name.toLowerCase().includes(query) ||
          s.products.toLowerCase().includes(query) ||
          s.city.toLowerCase().includes(query)
      );
    }

    return result;
  }, [searchQuery, selectedCategory]);

  const handleSelectSupplier = (supplier) => {
    // Navigate to supplier detail screen
    // In a real app with dynamic routing: router.push(`/supplier/${supplier.id}`);
    console.log('Selected supplier:', supplier.name);
  };

  const renderSupplier = ({ item, index }) => (
    <AnimatedSupplierRow
      supplier={item}
      index={index}
      onPress={() => handleSelectSupplier(item)}
    />
  );

  const renderCategory = ({ item, index }) => (
    <AnimatedCategoryCard
      key={item.name}
      index={index}
      name={item.name}
      count={item.count}
      iconConfig={item.iconConfig}
      onPress={() => setSelectedCategory(item.name === selectedCategory ? null : item.name)}
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Suppliers</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.gray} style={styles.searchIcon} />
          <TextInput
              style={styles.searchInput}
              placeholder="Search suppliers, products..."
              placeholderTextColor={Colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
          />
      </View>

      {/* Categories */}
      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <FlatList
            data={categories}
            renderItem={renderCategory}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* Supplier List */}
      <FlatList
        data={filteredSuppliers}
        renderItem={renderSupplier}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            <EmptyState
                icon="business-outline"
                title="No Suppliers Found"
                subtitle="Try adjusting your search or filter."
            />
        }
      />

      <FAB icon="add" onPress={() => console.log('Add new supplier')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.extraLightGray
  },
  title: {
    ...Typography.h2,
    color: Colors.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  searchInput: {
    ...Typography.body,
    flex: 1,
    height: 44,
    backgroundColor: Colors.offWhite,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingLeft: Spacing.xxxxl,
    color: Colors.text
  },
  searchIcon: {
    position: 'absolute',
    left: Spacing.xxl,
    zIndex: 1,
  },
  categoriesSection: {
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.extraLightGray
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.text,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
  },
  categoriesList: {
    paddingHorizontal: Spacing.xl,
  },
  listContent: {
    paddingBottom: 80, // To avoid FAB overlap
  },
});
