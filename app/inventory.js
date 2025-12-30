import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useInventory, useInventoryStats } from '../hooks/useInventory';
import { StockBadge, InventoryValueDisplay } from '../components/StockLevelIndicator';

function StatsCard({ title, value, icon, color }) {
  return (
    <View style={[styles.statsCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={styles.statsValue}>{value}</Text>
      <Text style={styles.statsLabel}>{title}</Text>
    </View>
  );
}

function InventoryItem({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.itemCard} onPress={onPress}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
          {item.sku && <Text style={styles.itemSku}>SKU: {item.sku}</Text>}
        </View>
        <StockBadge quantity={item.quantity} minQuantity={item.min_quantity} />
      </View>
      <View style={styles.itemDetails}>
        <View style={styles.itemDetail}>
          <Text style={styles.itemDetailLabel}>Quantity</Text>
          <Text style={styles.itemDetailValue}>{item.quantity} {item.unit}</Text>
        </View>
        <View style={styles.itemDetail}>
          <Text style={styles.itemDetailLabel}>Category</Text>
          <Text style={styles.itemDetailValue}>{item.category}</Text>
        </View>
        {item.supplier && (
          <View style={styles.itemDetail}>
            <Text style={styles.itemDetailLabel}>Supplier</Text>
            <Text style={styles.itemDetailValue} numberOfLines={1}>
              {item.supplier.company_name}
            </Text>
          </View>
        )}
      </View>
      {item.unit_price > 0 && (
        <Text style={styles.itemValue}>
          ${(item.quantity * item.unit_price).toLocaleString()}
        </Text>
      )}
    </TouchableOpacity>
  );
}

function AddItemModal({ visible, onClose, onSave, categories, units }) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('Other');
  const [unit, setUnit] = useState('pieces');
  const [quantity, setQuantity] = useState('');
  const [minQuantity, setMinQuantity] = useState('10');
  const [unitPrice, setUnitPrice] = useState('');
  const [location, setLocation] = useState('');

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Item name is required');
      return;
    }

    onSave({
      name: name.trim(),
      sku: sku.trim() || null,
      category,
      unit,
      quantity: parseInt(quantity) || 0,
      min_quantity: parseInt(minQuantity) || 10,
      unit_price: parseFloat(unitPrice) || 0,
      location: location.trim() || null,
    });

    // Reset form
    setName('');
    setSku('');
    setCategory('Other');
    setUnit('pieces');
    setQuantity('');
    setMinQuantity('10');
    setUnitPrice('');
    setLocation('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.modalCancel}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Add Inventory Item</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.modalSave}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Item Name *</Text>
            <TextInput
              style={styles.formInput}
              value={name}
              onChangeText={setName}
              placeholder="Enter item name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>SKU (Optional)</Text>
            <TextInput
              style={styles.formInput}
              value={sku}
              onChangeText={setSku}
              placeholder="Enter SKU code"
              placeholderTextColor="#999"
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categoryRow}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryChip,
                      category === cat && styles.categoryChipActive,
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        category === cat && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.formLabel}>Quantity</Text>
              <TextInput
                style={styles.formInput}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="0"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.formGroup, { flex: 1, marginLeft: 12 }]}>
              <Text style={styles.formLabel}>Unit</Text>
              <View style={styles.pickerContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {units.slice(0, 4).map((u) => (
                    <TouchableOpacity
                      key={u.value}
                      style={[
                        styles.unitChip,
                        unit === u.value && styles.unitChipActive,
                      ]}
                      onPress={() => setUnit(u.value)}
                    >
                      <Text
                        style={[
                          styles.unitChipText,
                          unit === u.value && styles.unitChipTextActive,
                        ]}
                      >
                        {u.label.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.formLabel}>Min Quantity (Alert)</Text>
              <TextInput
                style={styles.formInput}
                value={minQuantity}
                onChangeText={setMinQuantity}
                placeholder="10"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.formGroup, { flex: 1, marginLeft: 12 }]}>
              <Text style={styles.formLabel}>Unit Price ($)</Text>
              <TextInput
                style={styles.formInput}
                value={unitPrice}
                onChangeText={setUnitPrice}
                placeholder="0.00"
                placeholderTextColor="#999"
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Storage Location</Text>
            <TextInput
              style={styles.formInput}
              value={location}
              onChangeText={setLocation}
              placeholder="e.g., Warehouse A, Shelf B3"
              placeholderTextColor="#999"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default function InventoryScreen() {
  const router = useRouter();
  const {
    items,
    loading,
    refreshing,
    refresh,
    createItem,
    categories,
    units,
    searchItems,
  } = useInventory();
  const stats = useInventoryStats();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const filteredItems = useMemo(() => {
    let filtered = searchQuery ? searchItems(searchQuery) : items;

    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Low Stock') {
        filtered = filtered.filter((item) =>
          item.quantity <= item.min_quantity && item.quantity > 0
        );
      } else if (selectedCategory === 'Out of Stock') {
        filtered = filtered.filter((item) => item.quantity === 0);
      } else {
        filtered = filtered.filter((item) => item.category === selectedCategory);
      }
    }

    return filtered;
  }, [items, searchQuery, selectedCategory, searchItems]);

  const handleAddItem = async (itemData) => {
    const result = await createItem(itemData);
    if (result.success) {
      Alert.alert('Success', 'Item added to inventory');
    } else {
      Alert.alert('Error', result.error || 'Failed to add item');
    }
  };

  const filterOptions = ['All', 'Low Stock', 'Out of Stock', ...categories];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Inventory</Text>
        <TouchableOpacity onPress={() => setShowAddModal(true)} style={styles.addButton}>
          <Ionicons name="add" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <StatsCard
          title="Total Items"
          value={stats.totalItems}
          icon="cube"
          color="#007AFF"
        />
        <StatsCard
          title="Low Stock"
          value={stats.lowStockCount}
          icon="warning"
          color="#FF9500"
        />
        <StatsCard
          title="Out of Stock"
          value={stats.outOfStockCount}
          icon="close-circle"
          color="#FF3B30"
        />
      </View>

      {/* Total Value */}
      <View style={styles.valueRow}>
        <InventoryValueDisplay value={stats.totalValue} />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search items..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons
            name="filter"
            size={20}
            color={showFilters ? '#fff' : '#007AFF'}
          />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      {showFilters && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContent}
        >
          {filterOptions.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                selectedCategory === filter && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategory(filter)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedCategory === filter && styles.filterChipTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Items List */}
      <FlatList
        data={filteredItems}
        renderItem={({ item }) => (
          <InventoryItem
            item={item}
            onPress={() => router.push(`/inventory/${item.id}`)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#007AFF"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No inventory items</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Try a different search term' : 'Tap + to add your first item'}
            </Text>
          </View>
        }
      />

      <AddItemModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddItem}
        categories={categories}
        units={units}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  addButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  statsCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    alignItems: 'center',
  },
  statsValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginTop: 4,
  },
  statsLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  valueRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 8,
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a1a1a',
  },
  filterButton: {
    width: 44,
    height: 44,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterContainer: {
    marginBottom: 8,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  itemSku: {
    fontSize: 12,
    color: '#999',
  },
  itemDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  itemDetail: {},
  itemDetailLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 2,
  },
  itemDetailValue: {
    fontSize: 13,
    color: '#1a1a1a',
    fontWeight: '500',
  },
  itemValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginTop: 12,
    textAlign: 'right',
  },
  emptyContainer: {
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
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#fff',
  },
  modalCancel: {
    fontSize: 16,
    color: '#666',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  formRow: {
    flexDirection: 'row',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  categoryChipActive: {
    backgroundColor: '#007AFF',
  },
  categoryChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: '#fff',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  unitChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  unitChipActive: {
    backgroundColor: '#007AFF',
  },
  unitChipText: {
    fontSize: 12,
    color: '#666',
  },
  unitChipTextActive: {
    color: '#fff',
  },
});
