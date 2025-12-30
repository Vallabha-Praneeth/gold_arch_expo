import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuotes } from '../hooks/useQuotes';
import { useDeals } from '../hooks/useDeals';
import { useSuppliers } from '../hooks/useSuppliers';
import { useTheme } from '../hooks/useTheme';
import { SkeletonListItem } from '../components/Skeleton';
import { AnimatedListItem } from '../components/AnimatedView';
import { AnimatedCard, AnimatedButton } from '../components/AnimatedButton';

const STATUS_COLORS = {
  pending: { bg: '#FFF3CD', text: '#856404', icon: 'time-outline' },
  accepted: { bg: '#D4EDDA', text: '#155724', icon: 'checkmark-circle-outline' },
  rejected: { bg: '#F8D7DA', text: '#721C24', icon: 'close-circle-outline' },
  expired: { bg: '#E2E3E5', text: '#383D41', icon: 'calendar-outline' },
};

// Loading skeleton for quotes list
function LoadingSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.listContent, { backgroundColor: colors.background }]}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
        <SkeletonListItem key={i} showAvatar={false} lines={3} />
      ))}
    </View>
  );
}

export default function QuotesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { quotes, loading, refreshing, refresh, createQuote, metrics } = useQuotes();
  const { deals } = useDeals();
  const { suppliers: allSuppliers } = useSuppliers();

  const [modalVisible, setModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  // Form state
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [quoteNumber, setQuoteNumber] = useState('');
  const [quoteDate, setQuoteDate] = useState(new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState('');
  const [subtotal, setSubtotal] = useState('');
  const [tax, setTax] = useState('');
  const [total, setTotal] = useState('');
  const [notes, setNotes] = useState('');

  // Picker modals
  const [dealPickerVisible, setDealPickerVisible] = useState(false);
  const [supplierPickerVisible, setSupplierPickerVisible] = useState(false);

  const filteredQuotes = filterStatus === 'all'
    ? quotes
    : quotes.filter(q => q.status === filterStatus);

  const handleCreateQuote = async () => {
    if (!selectedDeal || !selectedSupplier) {
      Alert.alert('Missing Info', 'Please select a deal and supplier');
      return;
    }

    const result = await createQuote({
      deal_id: selectedDeal.id,
      supplier_id: selectedSupplier.id,
      quote_number: quoteNumber,
      quote_date: quoteDate,
      valid_until: validUntil || null,
      subtotal: parseFloat(subtotal) || 0,
      tax: parseFloat(tax) || 0,
      total: parseFloat(total) || 0,
      status: 'pending',
      notes,
      items: [], // Can be expanded later
    });

    if (result.success) {
      setModalVisible(false);
      resetForm();
      Alert.alert('Success', 'Quote created successfully');
    } else {
      Alert.alert('Error', result.error);
    }
  };

  const resetForm = () => {
    setSelectedDeal(null);
    setSelectedSupplier(null);
    setQuoteNumber('');
    setQuoteDate(new Date().toISOString().split('T')[0]);
    setValidUntil('');
    setSubtotal('');
    setTax('');
    setTotal('');
    setNotes('');
  };

  const renderQuote = ({ item, index }) => {
    const statusConfig = STATUS_COLORS[item.status] || STATUS_COLORS.pending;
    const isExpired = item.valid_until && new Date(item.valid_until) < new Date();

    return (
      <AnimatedListItem index={index} staggerDelay={50}>
        <AnimatedCard onPress={() => router.push(`/quote/${item.id}`)}>
          <View style={styles.quoteCard} accessibilityLabel={`Quote ${item.quote_number || item.id}`}>
            <View style={styles.quoteHeader}>
              <View style={styles.quoteHeaderLeft}>
                <Text style={[styles.quoteNumber, { color: colors.text }]}>
                  {item.quote_number || `Q-${item.id.slice(0, 8)}`}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                  <Ionicons name={statusConfig.icon} size={14} color={statusConfig.text} />
                  <Text style={[styles.statusText, { color: statusConfig.text }]}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </Text>
                </View>
              </View>
              <Text style={[styles.quoteTotal, { color: colors.primary }]}>${(item.total || 0).toLocaleString()}</Text>
            </View>

            <View style={styles.quoteDetails}>
              <View style={styles.detailRow}>
                <Ionicons name="briefcase-outline" size={16} color={colors.icon} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.deal?.title || 'No deal'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="business-outline" size={16} color={colors.icon} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {item.supplier?.name || 'Unknown supplier'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="calendar-outline" size={16} color={colors.icon} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {new Date(item.quote_date).toLocaleDateString()}
                </Text>
              </View>
              {item.valid_until && (
                <View style={styles.detailRow}>
                  <Ionicons
                    name={isExpired ? "alert-circle-outline" : "time-outline"}
                    size={16}
                    color={isExpired ? "#DC3545" : colors.icon}
                  />
                  <Text style={[styles.detailText, { color: colors.textSecondary }, isExpired && styles.expiredText]}>
                    Valid until {new Date(item.valid_until).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </AnimatedCard>
      </AnimatedListItem>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.text }]}>Quotes</Text>
          <AnimatedButton
            onPress={() => setModalVisible(true)}
            style={[styles.addButton, { backgroundColor: colors.primary + '20' }]}
            feedback="press"
          >
            <Ionicons name="add" size={24} color={colors.primary} />
          </AnimatedButton>
        </View>

        <View style={styles.metricsRow}>
          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.metricValue, { color: colors.text }]}>{metrics.total}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Total</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.metricValue, { color: colors.text }]}>{metrics.pending}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Pending</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.metricValue, { color: colors.text }]}>{metrics.accepted}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Accepted</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.metricValue, styles.metricValueGreen]}>
              ${(metrics.totalValue / 1000).toFixed(1)}K
            </Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Value</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {['all', 'pending', 'accepted', 'rejected'].map(status => (
            <AnimatedButton
              key={status}
              onPress={() => setFilterStatus(status)}
              style={[
                styles.filterChip,
                { backgroundColor: colors.card, borderColor: colors.border },
                filterStatus === status && { backgroundColor: colors.primary }
              ]}
              feedback="press"
            >
              <Text style={[
                styles.filterChipText,
                { color: colors.textSecondary },
                filterStatus === status && styles.filterChipTextActive
              ]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </AnimatedButton>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <FlatList
          data={filteredQuotes}
          renderItem={renderQuote}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.primary}
              title="Pull to refresh"
              titleColor={colors.textSecondary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color={colors.icon} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No quotes yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>Create your first quote</Text>
            </View>
          }
        />
      )}

      {/* Create Quote Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Quote</Text>
            <TouchableOpacity onPress={handleCreateQuote}>
              <Text style={styles.modalSave}>Create</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalForm}>
            {/* Deal Selector */}
            <Text style={styles.formLabel}>Deal *</Text>
            <TouchableOpacity
              style={styles.formPicker}
              onPress={() => setDealPickerVisible(true)}
            >
              <Text style={selectedDeal ? styles.formPickerText : styles.formPickerPlaceholder}>
                {selectedDeal ? selectedDeal.title : 'Select deal...'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#999" />
            </TouchableOpacity>

            {/* Supplier Selector */}
            <Text style={styles.formLabel}>Supplier *</Text>
            <TouchableOpacity
              style={styles.formPicker}
              onPress={() => setSupplierPickerVisible(true)}
            >
              <Text style={selectedSupplier ? styles.formPickerText : styles.formPickerPlaceholder}>
                {selectedSupplier ? selectedSupplier.name : 'Select supplier...'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#999" />
            </TouchableOpacity>

            <Text style={styles.formLabel}>Quote Number</Text>
            <TextInput
              style={styles.formInput}
              value={quoteNumber}
              onChangeText={setQuoteNumber}
              placeholder="Q-2025-001"
              placeholderTextColor="#999"
            />

            <Text style={styles.formLabel}>Quote Date</Text>
            <TextInput
              style={styles.formInput}
              value={quoteDate}
              onChangeText={setQuoteDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
            />

            <Text style={styles.formLabel}>Valid Until</Text>
            <TextInput
              style={styles.formInput}
              value={validUntil}
              onChangeText={setValidUntil}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
            />

            <View style={styles.formRow}>
              <View style={styles.formHalf}>
                <Text style={styles.formLabel}>Subtotal</Text>
                <TextInput
                  style={styles.formInput}
                  value={subtotal}
                  onChangeText={setSubtotal}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.formHalf}>
                <Text style={styles.formLabel}>Tax</Text>
                <TextInput
                  style={styles.formInput}
                  value={tax}
                  onChangeText={setTax}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            <Text style={styles.formLabel}>Total</Text>
            <TextInput
              style={styles.formInput}
              value={total}
              onChangeText={setTotal}
              placeholder="0.00"
              keyboardType="decimal-pad"
              placeholderTextColor="#999"
            />

            <Text style={styles.formLabel}>Notes</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional notes..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Deal Picker Modal */}
      <Modal
        visible={dealPickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setDealPickerVisible(false)}
      >
        <SafeAreaView style={styles.pickerModal}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>Select Deal</Text>
            <TouchableOpacity onPress={() => setDealPickerVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={deals}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => {
                  setSelectedDeal(item);
                  setDealPickerVisible(false);
                }}
              >
                <Text style={styles.pickerItemText}>{item.title}</Text>
                <Text style={styles.pickerItemSubtext}>{item.stage}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* Supplier Picker Modal */}
      <Modal
        visible={supplierPickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSupplierPickerVisible(false)}
      >
        <SafeAreaView style={styles.pickerModal}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>Select Supplier</Text>
            <TouchableOpacity onPress={() => setSupplierPickerVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={allSuppliers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => {
                  setSelectedSupplier(item);
                  setSupplierPickerVisible(false);
                }}
              >
                <Text style={styles.pickerItemText}>{item.name}</Text>
                <Text style={styles.pickerItemSubtext}>{item.city || 'No location'}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  metricValueGreen: {
    color: '#34C759',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
  },
  filterRow: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F8F9FA',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
  },
  quoteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  quoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  quoteHeaderLeft: {
    flex: 1,
    gap: 8,
  },
  quoteNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  quoteTotal: {
    fontSize: 22,
    fontWeight: '700',
    color: '#007AFF',
  },
  quoteDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  expiredText: {
    color: '#DC3545',
    fontWeight: '500',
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
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  modalCancel: {
    fontSize: 16,
    color: '#007AFF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalForm: {
    flex: 1,
    padding: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  formTextArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  formPicker: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  formPickerText: {
    fontSize: 16,
    color: '#333',
  },
  formPickerPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formHalf: {
    flex: 1,
  },
  pickerModal: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  pickerItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  pickerItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  pickerItemSubtext: {
    fontSize: 14,
    color: '#666',
  },
});
