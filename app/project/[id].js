import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useProjects } from '../../hooks/useProjects';
import { useBOM } from '../../hooks/useBOM';
import { useSuppliers } from '../../hooks/useSuppliers';

export default function ProjectDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { projects } = useProjects();
  const { bomItems, totalCost, addBOMItem, updateBOMItem, deleteBOMItem } = useBOM(id);
  const { suppliers } = useSuppliers();

  const [showAddBOMModal, setShowAddBOMModal] = useState(false);
  const [showSupplierPicker, setShowSupplierPicker] = useState(false);
  const [newBOMItem, setNewBOMItem] = useState({
    item_name: '',
    description: '',
    quantity: '',
    unit: '',
    unit_price: '',
    supplier_id: null,
    status: 'pending',
  });

  const project = projects.find(p => p.id === id);

  if (!project) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Project not found</Text>
      </SafeAreaView>
    );
  }

  const handleAddBOMItem = async () => {
    if (!newBOMItem.item_name.trim()) {
      Alert.alert('Error', 'Item name is required');
      return;
    }

    const bomData = {
      item_name: newBOMItem.item_name.trim(),
      description: newBOMItem.description.trim() || null,
      quantity: newBOMItem.quantity ? parseFloat(newBOMItem.quantity) : null,
      unit: newBOMItem.unit.trim() || null,
      unit_price: newBOMItem.unit_price ? parseFloat(newBOMItem.unit_price) : null,
      supplier_id: newBOMItem.supplier_id,
      status: newBOMItem.status,
    };

    const result = await addBOMItem(bomData);
    if (result.success) {
      setShowAddBOMModal(false);
      setNewBOMItem({
        item_name: '',
        description: '',
        quantity: '',
        unit: '',
        unit_price: '',
        supplier_id: null,
        status: 'pending',
      });
      Alert.alert('Success', 'BOM item added');
    } else {
      Alert.alert('Error', 'Failed to add item');
    }
  };

  const handleDeleteBOMItem = (item) => {
    Alert.alert('Delete Item', `Remove "${item.item_name}" from BOM?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBOMItem(item.id);
        },
      },
    ]);
  };

  const selectedSupplier = suppliers.find(s => s.id === newBOMItem.supplier_id);

  const renderBOMItem = ({ item }) => (
    <View style={styles.bomItem}>
      <View style={styles.bomHeader}>
        <Text style={styles.bomItemName}>{item.item_name}</Text>
        <TouchableOpacity onPress={() => handleDeleteBOMItem(item)}>
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>
      {item.description && (
        <Text style={styles.bomDescription}>{item.description}</Text>
      )}
      <View style={styles.bomMeta}>
        <Text style={styles.bomMetaText}>
          Qty: {item.quantity} {item.unit}
        </Text>
        {item.unit_price && (
          <Text style={styles.bomMetaText}>
            ${item.unit_price.toLocaleString()} each
          </Text>
        )}
      </View>
      {item.supplier && (
        <View style={styles.bomSupplier}>
          <Ionicons name="business" size={14} color="#007AFF" />
          <Text style={styles.bomSupplierName}>{item.supplier.name}</Text>
        </View>
      )}
      {item.total_price && (
        <Text style={styles.bomTotal}>
          Total: ${item.total_price.toLocaleString()}
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.projectName}>{project.name}</Text>
        {project.description && (
          <Text style={styles.projectDescription}>{project.description}</Text>
        )}

        <View style={styles.projectMeta}>
          {project.location && (
            <View style={styles.metaRow}>
              <Ionicons name="location" size={16} color="#666" />
              <Text style={styles.metaText}>{project.location}</Text>
            </View>
          )}
          {project.budget && (
            <View style={styles.metaRow}>
              <Ionicons name="cash" size={16} color="#666" />
              <Text style={styles.metaText}>Budget: ${project.budget.toLocaleString()}</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bill of Materials</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddBOMModal(true)}
            >
              <Ionicons name="add" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>

          {bomItems.length === 0 ? (
            <View style={styles.emptyBOM}>
              <Text style={styles.emptyText}>No items yet</Text>
              <Text style={styles.emptySubtext}>Tap + to add materials</Text>
            </View>
          ) : (
            <>
              <FlatList
                data={bomItems}
                renderItem={renderBOMItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
              <View style={styles.totalSection}>
                <Text style={styles.totalLabel}>Total Cost:</Text>
                <Text style={styles.totalValue}>${totalCost.toLocaleString()}</Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Add BOM Item Modal */}
      <Modal
        visible={showAddBOMModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddBOMModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddBOMModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Material</Text>
            <TouchableOpacity onPress={handleAddBOMItem}>
              <Text style={styles.modalSave}>Add</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Item Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Kitchen Cabinets"
              value={newBOMItem.item_name}
              onChangeText={(text) => setNewBOMItem({ ...newBOMItem, item_name: text })}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Item details..."
              value={newBOMItem.description}
              onChangeText={(text) => setNewBOMItem({ ...newBOMItem, description: text })}
              multiline
            />

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Quantity</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., 10"
                  value={newBOMItem.quantity}
                  onChangeText={(text) => setNewBOMItem({ ...newBOMItem, quantity: text })}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Unit</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., pcs"
                  value={newBOMItem.unit}
                  onChangeText={(text) => setNewBOMItem({ ...newBOMItem, unit: text })}
                />
              </View>
            </View>

            <Text style={styles.label}>Unit Price</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 5000"
              value={newBOMItem.unit_price}
              onChangeText={(text) => setNewBOMItem({ ...newBOMItem, unit_price: text })}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Supplier (Optional)</Text>
            <TouchableOpacity
              style={styles.supplierPicker}
              onPress={() => setShowSupplierPicker(true)}
            >
              <Text style={styles.supplierPickerText}>
                {selectedSupplier ? selectedSupplier.name : 'Select supplier...'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Supplier Picker Modal */}
      <Modal
        visible={showSupplierPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSupplierPicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowSupplierPicker(false)}>
              <Text style={styles.modalCancel}>Done</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select Supplier</Text>
            <View style={{ width: 60 }} />
          </View>
          <FlatList
            data={suppliers}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.supplierOption}
                onPress={() => {
                  setNewBOMItem({ ...newBOMItem, supplier_id: item.id });
                  setShowSupplierPicker(false);
                }}
              >
                <Text style={styles.supplierOptionName}>{item.name}</Text>
                {item.city && (
                  <Text style={styles.supplierOptionCity}>{item.city}</Text>
                )}
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
          />
        </SafeAreaView>
      </Modal>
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
    paddingBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 17,
    color: '#007AFF',
    marginLeft: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  projectName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  projectDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
  projectMeta: {
    marginBottom: 24,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bomItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  bomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bomItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
  },
  bomDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  bomMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  bomMetaText: {
    fontSize: 13,
    color: '#666',
  },
  bomSupplier: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  bomSupplierName: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
  },
  bomTotal: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  emptyBOM: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
    borderTopWidth: 2,
    borderTopColor: '#e9ecef',
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#34C759',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  modalCancel: {
    fontSize: 16,
    color: '#007AFF',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  supplierPicker: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e9ecef',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  supplierPickerText: {
    fontSize: 16,
    color: '#333',
  },
  supplierOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  supplierOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  supplierOptionCity: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});
