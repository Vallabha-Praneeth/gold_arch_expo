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
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDeals } from '../hooks/useDeals';
import { useSuppliers } from '../hooks/useSuppliers';
import { useProjects } from '../hooks/useProjects';
import { useTheme } from '../hooks/useTheme';
import { SkeletonCard } from '../components/Skeleton';
import { AnimatedListItem } from '../components/AnimatedView';
import { AnimatedCard } from '../components/AnimatedButton';

const STAGES = [
  { key: 'inquiry', label: 'Inquiry', color: '#8E8E93' },
  { key: 'quote_requested', label: 'Quote Requested', color: '#007AFF' },
  { key: 'quote_received', label: 'Quote Received', color: '#5856D6' },
  { key: 'negotiating', label: 'Negotiating', color: '#FF9500' },
  { key: 'po_sent', label: 'PO Sent', color: '#FFB800' },
  { key: 'confirmed', label: 'Confirmed', color: '#34C759' },
];

// Validation helper functions
const validateDealForm = (deal) => {
  const errors = {};

  if (!deal.title?.trim()) {
    errors.title = 'Deal title is required';
  } else if (deal.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters';
  } else if (deal.title.trim().length > 100) {
    errors.title = 'Title must be less than 100 characters';
  }

  if (!deal.supplier_id) {
    errors.supplier = 'Please select a supplier';
  }

  if (deal.estimated_value) {
    const value = parseFloat(deal.estimated_value);
    if (isNaN(value)) {
      errors.estimated_value = 'Please enter a valid number';
    } else if (value < 0) {
      errors.estimated_value = 'Value cannot be negative';
    } else if (value > 999999999) {
      errors.estimated_value = 'Value is too large';
    }
  }

  if (deal.probability) {
    const prob = parseInt(deal.probability, 10);
    if (isNaN(prob)) {
      errors.probability = 'Please enter a valid percentage';
    } else if (prob < 0 || prob > 100) {
      errors.probability = 'Probability must be between 0 and 100';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Loading skeleton for deals list
function LoadingSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.listContent, { backgroundColor: colors.background }]}>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <SkeletonCard key={i} height={140} />
      ))}
    </View>
  );
}

export default function DealsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { deals, loading, createDeal, totalValue, refresh } = useDeals();
  const { suppliers } = useSuppliers();
  const { projects } = useProjects();
  const [refreshing, setRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState('list');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSupplierPicker, setShowSupplierPicker] = useState(false);
  const [showProjectPicker, setShowProjectPicker] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [newDeal, setNewDeal] = useState({
    title: '',
    description: '',
    supplier_id: null,
    project_id: null,
    stage: 'inquiry',
    estimated_value: '',
    probability: '50',
  });

  const handleDealPress = (deal) => {
    router.push(`/deal/${deal.id}`);
  };

  const resetForm = () => {
    setNewDeal({
      title: '',
      description: '',
      supplier_id: null,
      project_id: null,
      stage: 'inquiry',
      estimated_value: '',
      probability: '50',
    });
    setFormErrors({});
  };

  const handleAddDeal = async () => {
    // Prevent double submission
    if (isSubmitting) return;

    // Validate form
    const validation = validateDealForm(newDeal);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const dealData = {
        title: newDeal.title.trim(),
        description: newDeal.description?.trim() || null,
        supplier_id: newDeal.supplier_id,
        project_id: newDeal.project_id,
        stage: newDeal.stage,
        estimated_value: newDeal.estimated_value
          ? parseFloat(newDeal.estimated_value)
          : null,
        probability: newDeal.probability
          ? parseInt(newDeal.probability, 10)
          : 50,
      };

      const result = await createDeal(dealData);
      if (result.success) {
        setShowAddModal(false);
        resetForm();
        Alert.alert('Success', 'Deal created successfully');
      } else {
        Alert.alert('Error', result.error || 'Failed to create deal');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setShowAddModal(false);
    resetForm();
  };

  const selectedSupplier = suppliers.find(s => s.id === newDeal.supplier_id);
  const selectedProject = projects.find(p => p.id === newDeal.project_id);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const updateFormField = (field, value) => {
    setNewDeal(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const renderDealCard = ({ item, index }) => {
    const stageInfo = STAGES.find(s => s.key === item.stage);
    return (
      <AnimatedListItem index={index} staggerDelay={50}>
        <AnimatedCard onPress={() => handleDealPress(item)}>
          <View style={styles.dealCard}>
            <View style={styles.dealHeader}>
              <Text style={[styles.dealTitle, { color: colors.text }]} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={[styles.stageBadge, { backgroundColor: stageInfo?.color + '20' }]}>
                <Text style={[styles.stageText, { color: stageInfo?.color }]}>
                  {stageInfo?.label}
                </Text>
              </View>
            </View>

            {item.supplier && (
              <View style={styles.dealMeta}>
                <Ionicons name="business" size={14} color={colors.icon} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {item.supplier.name}
                </Text>
              </View>
            )}

            {item.project && (
              <View style={styles.dealMeta}>
                <Ionicons name="folder" size={14} color={colors.icon} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {item.project.name}
                </Text>
              </View>
            )}

            <View style={[styles.dealFooter, { borderTopColor: colors.border }]}>
              {item.estimated_value != null && (
                <Text style={styles.dealValue}>
                  ${item.estimated_value.toLocaleString()}
                </Text>
              )}
              {item.probability != null && (
                <Text style={[styles.dealProbability, { color: colors.textSecondary }]}>
                  {item.probability}% likely
                </Text>
              )}
            </View>
          </View>
        </AnimatedCard>
      </AnimatedListItem>
    );
  };

  const renderPipelineStage = (stage) => {
    const stageDeals = deals.filter(d => d.stage === stage.key);
    const stageValue = stageDeals.reduce((sum, d) => sum + (d.estimated_value || 0), 0);

    return (
      <View key={stage.key} style={styles.pipelineStage}>
        <View style={[styles.pipelineHeader, { backgroundColor: stage.color + '20' }]}>
          <Text style={[styles.pipelineTitle, { color: stage.color }]}>
            {stage.label}
          </Text>
          <Text style={[styles.pipelineCount, { color: stage.color }]}>
            {stageDeals.length}
          </Text>
        </View>
        <View style={styles.pipelineContent}>
          {stageDeals.map((deal) => (
            <TouchableOpacity
              key={deal.id}
              style={styles.pipelineCard}
              onPress={() => handleDealPress(deal)}
            >
              <Text style={styles.pipelineCardTitle} numberOfLines={2}>
                {deal.title}
              </Text>
              {deal.estimated_value != null && (
                <Text style={styles.pipelineCardValue}>
                  ${deal.estimated_value.toLocaleString()}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
        {stageValue > 0 && (
          <Text style={styles.pipelineTotal}>${stageValue.toLocaleString()}</Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Deals</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Total Value: ${totalValue.toLocaleString()}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.viewToggle,
              { backgroundColor: colors.surface, borderColor: colors.border },
              viewMode === 'list' && styles.viewToggleActive,
            ]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons name="list" size={20} color={viewMode === 'list' ? colors.primary : colors.icon} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.viewToggle,
              { backgroundColor: colors.surface, borderColor: colors.border },
              viewMode === 'pipeline' && styles.viewToggleActive,
            ]}
            onPress={() => setViewMode('pipeline')}
          >
            <Ionicons name="grid" size={20} color={viewMode === 'pipeline' ? colors.primary : colors.icon} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <LoadingSkeleton />
      ) : deals.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="briefcase-outline" size={64} color={colors.icon} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No deals yet</Text>
          <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
            Tap + to create your first deal
          </Text>
        </View>
      ) : viewMode === 'list' ? (
        <FlatList
          data={deals}
          renderItem={renderDealCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              title="Pull to refresh"
              titleColor={colors.textSecondary}
            />
          }
        />
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pipelineContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
        >
          {STAGES.map(stage => renderPipelineStage(stage))}
        </ScrollView>
      )}

      {/* Add Deal Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseModal}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCloseModal} disabled={isSubmitting}>
              <Text style={[styles.modalCancel, isSubmitting && styles.disabledText]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Deal</Text>
            <TouchableOpacity
              onPress={handleAddDeal}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#007AFF" />
              ) : (
                <Text style={styles.modalSave}>Create</Text>
              )}
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Deal Title *</Text>
            <TextInput
              style={[styles.input, formErrors.title && styles.inputError]}
              placeholder="e.g., Kitchen Cabinet Order"
              value={newDeal.title}
              onChangeText={(text) => updateFormField('title', text)}
              editable={!isSubmitting}
              maxLength={100}
            />
            {formErrors.title && (
              <Text style={styles.errorText}>{formErrors.title}</Text>
            )}

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Deal details..."
              value={newDeal.description}
              onChangeText={(text) => updateFormField('description', text)}
              multiline
              editable={!isSubmitting}
              maxLength={500}
            />

            <Text style={styles.label}>Supplier *</Text>
            <TouchableOpacity
              style={[styles.picker, formErrors.supplier && styles.inputError]}
              onPress={() => setShowSupplierPicker(true)}
              disabled={isSubmitting}
            >
              <Text style={[styles.pickerText, !selectedSupplier && styles.pickerPlaceholder]}>
                {selectedSupplier ? selectedSupplier.name : 'Select supplier...'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
            {formErrors.supplier && (
              <Text style={styles.errorText}>{formErrors.supplier}</Text>
            )}

            <Text style={styles.label}>Project (Optional)</Text>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => setShowProjectPicker(true)}
              disabled={isSubmitting}
            >
              <Text style={[styles.pickerText, !selectedProject && styles.pickerPlaceholder]}>
                {selectedProject ? selectedProject.name : 'Select project...'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Estimated Value ($)</Text>
                <TextInput
                  style={[styles.input, formErrors.estimated_value && styles.inputError]}
                  placeholder="e.g., 50000"
                  value={newDeal.estimated_value}
                  onChangeText={(text) => {
                    // Only allow numbers and decimal point
                    const cleaned = text.replace(/[^0-9.]/g, '');
                    updateFormField('estimated_value', cleaned);
                  }}
                  keyboardType="decimal-pad"
                  editable={!isSubmitting}
                />
                {formErrors.estimated_value && (
                  <Text style={styles.errorText}>{formErrors.estimated_value}</Text>
                )}
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Probability %</Text>
                <TextInput
                  style={[styles.input, formErrors.probability && styles.inputError]}
                  placeholder="e.g., 75"
                  value={newDeal.probability}
                  onChangeText={(text) => {
                    // Only allow numbers 0-100
                    const cleaned = text.replace(/[^0-9]/g, '');
                    if (cleaned === '' || parseInt(cleaned, 10) <= 100) {
                      updateFormField('probability', cleaned);
                    }
                  }}
                  keyboardType="number-pad"
                  editable={!isSubmitting}
                  maxLength={3}
                />
                {formErrors.probability && (
                  <Text style={styles.errorText}>{formErrors.probability}</Text>
                )}
              </View>
            </View>

            <Text style={styles.label}>Stage</Text>
            <View style={styles.stageOptions}>
              {STAGES.map((stage) => (
                <TouchableOpacity
                  key={stage.key}
                  style={[
                    styles.stageOption,
                    newDeal.stage === stage.key && styles.stageOptionActive,
                    { borderColor: stage.color },
                  ]}
                  onPress={() => updateFormField('stage', stage.key)}
                  disabled={isSubmitting}
                >
                  <Text
                    style={[
                      styles.stageOptionText,
                      newDeal.stage === stage.key && { color: stage.color },
                    ]}
                  >
                    {stage.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Supplier Picker */}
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
                style={styles.option}
                onPress={() => {
                  updateFormField('supplier_id', item.id);
                  setShowSupplierPicker(false);
                }}
              >
                <Text style={styles.optionName}>{item.name}</Text>
                {item.city && <Text style={styles.optionSubtext}>{item.city}</Text>}
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={styles.emptyPickerContainer}>
                <Text style={styles.emptyPickerText}>No suppliers available</Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>

      {/* Project Picker */}
      <Modal
        visible={showProjectPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowProjectPicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowProjectPicker(false)}>
              <Text style={styles.modalCancel}>Done</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select Project</Text>
            <View style={{ width: 60 }} />
          </View>
          <FlatList
            data={projects}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.option}
                onPress={() => {
                  updateFormField('project_id', item.id);
                  setShowProjectPicker(false);
                }}
              >
                <Text style={styles.optionName}>{item.name}</Text>
                {item.location && <Text style={styles.optionSubtext}>{item.location}</Text>}
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={styles.emptyPickerContainer}>
                <Text style={styles.emptyPickerText}>No projects available</Text>
              </View>
            }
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  viewToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  viewToggleActive: {
    backgroundColor: '#007AFF20',
    borderColor: '#007AFF',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 20,
  },
  dealCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  dealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  dealTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 12,
  },
  stageBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  stageText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dealMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  dealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  dealValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759',
  },
  dealProbability: {
    fontSize: 13,
    color: '#666',
  },
  pipelineContainer: {
    padding: 20,
    gap: 16,
  },
  pipelineStage: {
    width: 200,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
  },
  pipelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  pipelineTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  pipelineCount: {
    fontSize: 14,
    fontWeight: '700',
  },
  pipelineContent: {
    gap: 8,
    minHeight: 100,
  },
  pipelineCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  pipelineCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  pipelineCardValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#34C759',
  },
  pipelineTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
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
  disabledText: {
    opacity: 0.5,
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
  inputError: {
    borderColor: '#DC3545',
  },
  errorText: {
    fontSize: 12,
    color: '#DC3545',
    marginTop: 4,
    marginLeft: 4,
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
  picker: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e9ecef',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
  },
  pickerPlaceholder: {
    color: '#999',
  },
  stageOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  stageOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 2,
  },
  stageOptionActive: {
    backgroundColor: '#f8f9fa',
  },
  stageOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  option: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  optionSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  emptyPickerContainer: {
    flex: 1,
    padding: 40,
    alignItems: 'center',
  },
  emptyPickerText: {
    fontSize: 16,
    color: '#999',
  },
});
