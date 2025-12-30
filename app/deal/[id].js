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
import { useDeals } from '../../hooks/useDeals';
import { useActivities } from '../../hooks/useActivities';

const STAGES = [
  { key: 'inquiry', label: 'Inquiry', color: '#8E8E93' },
  { key: 'quote_requested', label: 'Quote Requested', color: '#007AFF' },
  { key: 'quote_received', label: 'Quote Received', color: '#5856D6' },
  { key: 'negotiating', label: 'Negotiating', color: '#FF9500' },
  { key: 'po_sent', label: 'PO Sent', color: '#FFB800' },
  { key: 'confirmed', label: 'Confirmed', color: '#34C759' },
];

export default function DealDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { deals, updateDeal, deleteDeal } = useDeals();
  const { activities, createActivity } = useActivities(id);

  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showEditDeal, setShowEditDeal] = useState(false);
  const [newActivity, setNewActivity] = useState({
    activity_type: 'note',
    description: '',
  });

  const deal = deals.find(d => d.id === id);

  const handleAddActivity = async () => {
    if (!newActivity.description.trim()) {
      Alert.alert('Error', 'Activity description is required');
      return;
    }

    const result = await createActivity({
      deal_id: id,
      activity_type: newActivity.activity_type,
      description: newActivity.description.trim(),
    });

    if (result.success) {
      setShowAddActivity(false);
      setNewActivity({ activity_type: 'note', description: '' });
      Alert.alert('Success', 'Activity added');
    } else {
      Alert.alert('Error', 'Failed to add activity');
    }
  };

  const handleUpdateStage = async (newStage) => {
    const result = await updateDeal(id, { stage: newStage });
    if (result.success) {
      Alert.alert('Success', 'Deal stage updated');
    } else {
      Alert.alert('Error', 'Failed to update stage');
    }
  };

  const handleMarkWon = async () => {
    Alert.alert(
      'Mark as Won',
      'Mark this deal as won?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Won',
          onPress: async () => {
            const result = await updateDeal(id, {
              is_won: true,
              stage: 'confirmed',
            });
            if (result.success) {
              Alert.alert('Success', 'Deal marked as won!');
            }
          },
        },
      ]
    );
  };

  const handleMarkLost = async () => {
    Alert.alert(
      'Mark as Lost',
      'Mark this deal as lost?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Lost',
          style: 'destructive',
          onPress: async () => {
            const result = await updateDeal(id, {
              stage: 'lost',
              is_won: false,
            });
            if (result.success) {
              Alert.alert('Success', 'Deal marked as lost');
            }
          },
        },
      ]
    );
  };

  const handleDeleteDeal = () => {
    Alert.alert(
      'Delete Deal',
      'This will permanently delete this deal and all activities. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteDeal(id);
            if (result.success) {
              router.back();
            } else {
              Alert.alert('Error', 'Failed to delete deal');
            }
          },
        },
      ]
    );
  };

  if (!deal) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Deal not found</Text>
      </SafeAreaView>
    );
  }

  const currentStage = STAGES.find(s => s.key === deal.stage);
  const stageIndex = STAGES.findIndex(s => s.key === deal.stage);

  const getActivityIcon = (type) => {
    switch (type) {
      case 'call': return 'call';
      case 'email': return 'mail';
      case 'meeting': return 'people';
      case 'note': return 'document-text';
      case 'task': return 'checkbox';
      default: return 'chatbox-ellipses';
    }
  };

  const renderActivity = ({ item }) => (
    <View style={styles.activityItem}>
      <View style={styles.activityIcon}>
        <Ionicons name={getActivityIcon(item.activity_type)} size={16} color="#007AFF" />
      </View>
      <View style={styles.activityContent}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityType}>
            {item.activity_type.charAt(0).toUpperCase() + item.activity_type.slice(1)}
          </Text>
          <Text style={styles.activityDate}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
        </View>
        <Text style={styles.activityDescription}>{item.description}</Text>
      </View>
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
          <Text style={styles.backText}>Deals</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleDeleteDeal}>
          <Ionicons name="trash-outline" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Deal Header */}
        <View style={styles.dealHeader}>
          <Text style={styles.dealTitle}>{deal.title}</Text>
          {deal.description && (
            <Text style={styles.dealDescription}>{deal.description}</Text>
          )}

          {/* Status Badge */}
          <View style={styles.badges}>
            <View style={[styles.stageBadge, { backgroundColor: currentStage?.color + '20' }]}>
              <Text style={[styles.stageText, { color: currentStage?.color }]}>
                {currentStage?.label}
              </Text>
            </View>
            {deal.is_won && (
              <View style={[styles.wonBadge]}>
                <Ionicons name="trophy" size={14} color="#34C759" />
                <Text style={styles.wonText}>Won</Text>
              </View>
            )}
          </View>
        </View>

        {/* Deal Info */}
        <View style={styles.section}>
          {deal.supplier && (
            <View style={styles.infoRow}>
              <Ionicons name="business" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Supplier</Text>
                <Text style={styles.infoValue}>{deal.supplier.name}</Text>
                {deal.supplier.city && (
                  <Text style={styles.infoSubtext}>{deal.supplier.city}</Text>
                )}
              </View>
            </View>
          )}

          {deal.project && (
            <View style={styles.infoRow}>
              <Ionicons name="folder" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Project</Text>
                <Text style={styles.infoValue}>{deal.project.name}</Text>
                <Text style={styles.infoSubtext}>{deal.project.status}</Text>
              </View>
            </View>
          )}

          {deal.estimated_value && (
            <View style={styles.infoRow}>
              <Ionicons name="cash" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Estimated Value</Text>
                <Text style={styles.infoValue}>
                  ${deal.estimated_value.toLocaleString()}
                </Text>
              </View>
            </View>
          )}

          {deal.probability && (
            <View style={styles.infoRow}>
              <Ionicons name="trending-up" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Probability</Text>
                <Text style={styles.infoValue}>{deal.probability}%</Text>
              </View>
            </View>
          )}

          {deal.expected_close_date && (
            <View style={styles.infoRow}>
              <Ionicons name="calendar" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Expected Close</Text>
                <Text style={styles.infoValue}>
                  {new Date(deal.expected_close_date).toLocaleDateString()}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Stage Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stage Progress</Text>
          <View style={styles.stagesContainer}>
            {STAGES.filter(s => s.key !== 'lost').map((stage, index) => {
              const isActive = index <= stageIndex;
              const isCurrent = stage.key === deal.stage;

              return (
                <TouchableOpacity
                  key={stage.key}
                  style={styles.stageItem}
                  onPress={() => handleUpdateStage(stage.key)}
                >
                  <View style={[
                    styles.stageCircle,
                    isActive && styles.stageCircleActive,
                    isCurrent && { backgroundColor: stage.color },
                  ]}>
                    {isActive && (
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    )}
                  </View>
                  <Text style={[
                    styles.stageLabelSmall,
                    isCurrent && { color: stage.color, fontWeight: '600' },
                  ]}>
                    {stage.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.wonButton]}
              onPress={handleMarkWon}
              disabled={deal.is_won}
            >
              <Ionicons name="trophy" size={20} color={deal.is_won ? '#999' : '#34C759'} />
              <Text style={[styles.actionButtonText, deal.is_won && styles.disabledText]}>
                Mark Won
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.lostButton]}
              onPress={handleMarkLost}
            >
              <Ionicons name="close-circle" size={20} color="#FF3B30" />
              <Text style={styles.actionButtonText}>Mark Lost</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Activities Timeline */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Activities</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddActivity(true)}
            >
              <Ionicons name="add" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>

          {activities.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="chatbox-ellipses-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No activities yet</Text>
              <Text style={styles.emptySubtext}>Tap + to add notes, calls, meetings</Text>
            </View>
          ) : (
            <FlatList
              data={activities}
              renderItem={renderActivity}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* Add Activity Modal */}
      <Modal
        visible={showAddActivity}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddActivity(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddActivity(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Activity</Text>
            <TouchableOpacity onPress={handleAddActivity}>
              <Text style={styles.modalSave}>Add</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Activity Type</Text>
            <View style={styles.activityTypes}>
              {['note', 'call', 'email', 'meeting', 'task'].map(type => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.activityTypeChip,
                    newActivity.activity_type === type && styles.activityTypeChipActive,
                  ]}
                  onPress={() => setNewActivity({ ...newActivity, activity_type: type })}
                >
                  <Text style={[
                    styles.activityTypeText,
                    newActivity.activity_type === type && styles.activityTypeTextActive,
                  ]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="What happened?"
              value={newActivity.description}
              onChangeText={(text) => setNewActivity({ ...newActivity, description: text })}
              multiline
            />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  dealHeader: {
    marginBottom: 24,
  },
  dealTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  dealDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 12,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  stageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  stageText: {
    fontSize: 13,
    fontWeight: '600',
  },
  wonBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#34C75920',
  },
  wonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#34C759',
  },
  section: {
    marginBottom: 32,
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
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  infoSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  stagesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stageItem: {
    alignItems: 'center',
    flex: 1,
  },
  stageCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  stageCircleActive: {
    backgroundColor: '#007AFF',
  },
  stageLabelSmall: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
  },
  wonButton: {
    borderColor: '#34C759',
  },
  lostButton: {
    borderColor: '#FF3B30',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  disabledText: {
    color: '#999',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  activityItem: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  activityType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  activityDate: {
    fontSize: 12,
    color: '#999',
  },
  activityDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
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
  activityTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activityTypeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  activityTypeChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  activityTypeText: {
    fontSize: 14,
    color: '#666',
  },
  activityTypeTextActive: {
    color: '#fff',
    fontWeight: '600',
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
    minHeight: 120,
    textAlignVertical: 'top',
  },
});
