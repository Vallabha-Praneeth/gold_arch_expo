import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useInventoryItem, useInventory } from '../../hooks/useInventory';
import { useStockMovements } from '../../hooks/useStockMovements';
import { useProjects } from '../../hooks/useProjects';
import {
  StockLevelIndicator,
  StockQuantityDisplay,
  StockMovementIndicator,
  ReorderSuggestion,
} from '../../components/StockLevelIndicator';

function MovementItem({ movement }) {
  const typeLabels = {
    in: 'Stock In',
    out: 'Stock Out',
    adjustment: 'Adjustment',
    return: 'Return',
    damaged: 'Damaged',
    expired: 'Expired',
  };

  const typeIcons = {
    in: 'arrow-down-circle',
    out: 'arrow-up-circle',
    adjustment: 'swap-horizontal',
    return: 'return-down-back',
    damaged: 'warning',
    expired: 'time',
  };

  const typeColors = {
    in: '#34C759',
    out: '#FF3B30',
    adjustment: '#007AFF',
    return: '#34C759',
    damaged: '#FF9500',
    expired: '#FF9500',
  };

  return (
    <View style={styles.movementItem}>
      <View style={[styles.movementIcon, { backgroundColor: `${typeColors[movement.type]}15` }]}>
        <Ionicons name={typeIcons[movement.type]} size={20} color={typeColors[movement.type]} />
      </View>
      <View style={styles.movementInfo}>
        <Text style={styles.movementType}>{typeLabels[movement.type]}</Text>
        <Text style={styles.movementReason}>{movement.reason || 'No reason specified'}</Text>
        <Text style={styles.movementDate}>
          {new Date(movement.created_at).toLocaleDateString()}
        </Text>
        {movement.project && (
          <Text style={styles.movementProject}>Project: {movement.project.name}</Text>
        )}
      </View>
      <View style={styles.movementQuantity}>
        <StockMovementIndicator type={movement.type} quantity={movement.quantity} />
        <Text style={styles.movementAfter}>
          {movement.quantity_before} → {movement.quantity_after}
        </Text>
      </View>
    </View>
  );
}

function StockMovementModal({ visible, onClose, onSubmit, item, type = 'in', projects = [] }) {
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);

  const { movementReasons } = useStockMovements();
  const reasons = movementReasons[type] || [];

  const handleSubmit = () => {
    if (!quantity || parseInt(quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    if (!reason) {
      Alert.alert('Error', 'Please select a reason');
      return;
    }

    if (type === 'out' && parseInt(quantity) > item.quantity) {
      Alert.alert('Error', 'Cannot remove more than current stock');
      return;
    }

    onSubmit({
      quantity: parseInt(quantity),
      reason,
      notes,
      projectId: selectedProject,
    });

    setQuantity('');
    setReason('');
    setNotes('');
    setSelectedProject(null);
    onClose();
  };

  const title = type === 'in' ? 'Stock In' : type === 'out' ? 'Stock Out' : 'Adjust Stock';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.modalCancel}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{title}</Text>
          <TouchableOpacity onPress={handleSubmit}>
            <Text style={styles.modalSave}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          <View style={styles.currentStockBanner}>
            <Text style={styles.currentStockLabel}>Current Stock</Text>
            <Text style={styles.currentStockValue}>{item?.quantity} {item?.unit}</Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Quantity *</Text>
            <TextInput
              style={styles.formInput}
              value={quantity}
              onChangeText={setQuantity}
              placeholder="Enter quantity"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Reason *</Text>
            <View style={styles.reasonContainer}>
              {reasons.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.reasonChip, reason === r && styles.reasonChipActive]}
                  onPress={() => setReason(r)}
                >
                  <Text style={[styles.reasonChipText, reason === r && styles.reasonChipTextActive]}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {type === 'out' && projects.length > 0 && (
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Allocate to Project (Optional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.projectRow}>
                  {projects.map((project) => (
                    <TouchableOpacity
                      key={project.id}
                      style={[
                        styles.projectChip,
                        selectedProject === project.id && styles.projectChipActive,
                      ]}
                      onPress={() =>
                        setSelectedProject(
                          selectedProject === project.id ? null : project.id
                        )
                      }
                    >
                      <Text
                        style={[
                          styles.projectChipText,
                          selectedProject === project.id && styles.projectChipTextActive,
                        ]}
                      >
                        {project.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Notes (Optional)</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any additional notes..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default function InventoryDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { item, loading, error, refresh: refreshItem } = useInventoryItem(id);
  const { updateItem, deleteItem } = useInventory();
  const { movements, stockIn, stockOut, adjustStock, refresh: refreshMovements } = useStockMovements(id);
  const { projects } = useProjects();

  const [movementModal, setMovementModal] = useState({ visible: false, type: 'in' });
  const [isEditing, setIsEditing] = useState(false);
  const [editedItem, setEditedItem] = useState(null);

  const recentMovements = useMemo(() => movements.slice(0, 10), [movements]);

  const handleMovement = async ({ quantity, reason, notes, projectId }) => {
    let result;

    switch (movementModal.type) {
      case 'in':
        result = await stockIn(id, quantity, reason, notes);
        break;
      case 'out':
        result = await stockOut(id, quantity, reason, projectId, notes);
        break;
      case 'adjustment':
        result = await adjustStock(id, quantity, reason, notes);
        break;
      default:
        return;
    }

    if (result.success) {
      refreshItem();
      refreshMovements();
      Alert.alert('Success', 'Stock movement recorded');
    } else {
      Alert.alert('Error', result.error || 'Failed to record movement');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this inventory item? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteItem(id);
            if (result.success) {
              router.back();
            } else {
              Alert.alert('Error', result.error || 'Failed to delete item');
            }
          },
        },
      ]
    );
  };

  const handleSaveEdit = async () => {
    if (!editedItem.name.trim()) {
      Alert.alert('Error', 'Item name is required');
      return;
    }

    const result = await updateItem(id, editedItem);
    if (result.success) {
      setIsEditing(false);
      refreshItem();
      Alert.alert('Success', 'Item updated');
    } else {
      Alert.alert('Error', result.error || 'Failed to update item');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !item) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Item not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
        <TouchableOpacity onPress={() => {
          setEditedItem({ ...item });
          setIsEditing(true);
        }}>
          <Ionicons name="create-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stock Level Card */}
        <View style={styles.stockCard}>
          <View style={styles.stockHeader}>
            <StockQuantityDisplay
              quantity={item.quantity}
              unit={item.unit}
              minQuantity={item.min_quantity}
            />
            {item.unit_price > 0 && (
              <Text style={styles.stockValue}>
                ${(item.quantity * item.unit_price).toLocaleString()}
              </Text>
            )}
          </View>
          <StockLevelIndicator
            quantity={item.quantity}
            minQuantity={item.min_quantity}
            unit={item.unit}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionIn]}
            onPress={() => setMovementModal({ visible: true, type: 'in' })}
          >
            <Ionicons name="add-circle" size={20} color="#34C759" />
            <Text style={[styles.actionText, { color: '#34C759' }]}>Stock In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionOut]}
            onPress={() => setMovementModal({ visible: true, type: 'out' })}
          >
            <Ionicons name="remove-circle" size={20} color="#FF3B30" />
            <Text style={[styles.actionText, { color: '#FF3B30' }]}>Stock Out</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionAdjust]}
            onPress={() => setMovementModal({ visible: true, type: 'adjustment' })}
          >
            <Ionicons name="swap-horizontal" size={20} color="#007AFF" />
            <Text style={[styles.actionText, { color: '#007AFF' }]}>Adjust</Text>
          </TouchableOpacity>
        </View>

        {/* Reorder Suggestion */}
        <ReorderSuggestion
          item={item}
          onCreateQuote={(i, qty) => {
            router.push({
              pathname: '/quote/new',
              params: { item_id: i.id, quantity: qty },
            });
          }}
        />

        {/* Item Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.detailsCard}>
            {item.sku && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>SKU</Text>
                <Text style={styles.detailValue}>{item.sku}</Text>
              </View>
            )}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Category</Text>
              <Text style={styles.detailValue}>{item.category}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Min. Quantity</Text>
              <Text style={styles.detailValue}>{item.min_quantity} {item.unit}</Text>
            </View>
            {item.unit_price > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Unit Price</Text>
                <Text style={styles.detailValue}>${item.unit_price.toFixed(2)}</Text>
              </View>
            )}
            {item.location && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Location</Text>
                <Text style={styles.detailValue}>{item.location}</Text>
              </View>
            )}
            {item.supplier && (
              <TouchableOpacity
                style={styles.detailRow}
                onPress={() => router.push(`/supplier/${item.supplier.id}`)}
              >
                <Text style={styles.detailLabel}>Supplier</Text>
                <View style={styles.supplierLink}>
                  <Text style={[styles.detailValue, { color: '#007AFF' }]}>
                    {item.supplier.company_name}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color="#007AFF" />
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Movement History */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Movements</Text>
            {movements.length > 10 && (
              <TouchableOpacity>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            )}
          </View>
          {recentMovements.length > 0 ? (
            <View style={styles.movementsContainer}>
              {recentMovements.map((movement) => (
                <MovementItem key={movement.id} movement={movement} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyMovements}>
              <Text style={styles.emptyMovementsText}>No movements recorded yet</Text>
            </View>
          )}
        </View>

        {/* Delete Button */}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
          <Text style={styles.deleteText}>Delete Item</Text>
        </TouchableOpacity>
      </ScrollView>

      <StockMovementModal
        visible={movementModal.visible}
        onClose={() => setMovementModal({ visible: false, type: 'in' })}
        onSubmit={handleMovement}
        item={item}
        type={movementModal.type}
        projects={projects}
      />

      {/* Edit Modal */}
      <Modal visible={isEditing} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setIsEditing(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Item</Text>
            <TouchableOpacity onPress={handleSaveEdit}>
              <Text style={styles.modalSave}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Item Name</Text>
              <TextInput
                style={styles.formInput}
                value={editedItem?.name || ''}
                onChangeText={(text) => setEditedItem({ ...editedItem, name: text })}
                placeholder="Enter item name"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>SKU</Text>
              <TextInput
                style={styles.formInput}
                value={editedItem?.sku || ''}
                onChangeText={(text) => setEditedItem({ ...editedItem, sku: text })}
                placeholder="Enter SKU"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Min. Quantity (Alert Threshold)</Text>
              <TextInput
                style={styles.formInput}
                value={String(editedItem?.min_quantity || '')}
                onChangeText={(text) =>
                  setEditedItem({ ...editedItem, min_quantity: parseInt(text) || 0 })
                }
                placeholder="10"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Unit Price ($)</Text>
              <TextInput
                style={styles.formInput}
                value={String(editedItem?.unit_price || '')}
                onChangeText={(text) =>
                  setEditedItem({ ...editedItem, unit_price: parseFloat(text) || 0 })
                }
                placeholder="0.00"
                placeholderTextColor="#999"
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Storage Location</Text>
              <TextInput
                style={styles.formInput}
                value={editedItem?.location || ''}
                onChangeText={(text) => setEditedItem({ ...editedItem, location: text })}
                placeholder="e.g., Warehouse A, Shelf B3"
                placeholderTextColor="#999"
              />
            </View>
          </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  errorButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  errorButtonText: {
    color: '#fff',
    fontWeight: '600',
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
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
    marginHorizontal: 12,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  stockCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  stockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  stockValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
  },
  actionIn: {
    borderColor: '#34C75930',
    backgroundColor: '#34C75910',
  },
  actionOut: {
    borderColor: '#FF3B3030',
    backgroundColor: '#FF3B3010',
  },
  actionAdjust: {
    borderColor: '#007AFF30',
    backgroundColor: '#007AFF10',
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  supplierLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  movementsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  movementItem: {
    flexDirection: 'row',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  movementIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  movementInfo: {
    flex: 1,
  },
  movementType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  movementReason: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  movementDate: {
    fontSize: 12,
    color: '#999',
  },
  movementProject: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 2,
  },
  movementQuantity: {
    alignItems: 'flex-end',
  },
  movementAfter: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  emptyMovements: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  emptyMovementsText: {
    fontSize: 14,
    color: '#999',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    marginBottom: 24,
  },
  deleteText: {
    fontSize: 16,
    color: '#FF3B30',
    fontWeight: '500',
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
  currentStockBanner: {
    backgroundColor: '#007AFF15',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  currentStockLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  currentStockValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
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
  formTextArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  reasonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reasonChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  reasonChipActive: {
    backgroundColor: '#007AFF',
  },
  reasonChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  reasonChipTextActive: {
    color: '#fff',
  },
  projectRow: {
    flexDirection: 'row',
    gap: 8,
  },
  projectChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  projectChipActive: {
    backgroundColor: '#007AFF',
  },
  projectChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  projectChipTextActive: {
    color: '#fff',
  },
});
