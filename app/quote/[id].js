import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuotes } from '../../hooks/useQuotes';

const STATUS_COLORS = {
  pending: { bg: '#FFF3CD', text: '#856404' },
  accepted: { bg: '#D4EDDA', text: '#155724' },
  rejected: { bg: '#F8D7DA', text: '#721C24' },
};

export default function QuoteDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { quotes, acceptQuote, rejectQuote, deleteQuote, compareQuotes } = useQuotes();

  const [quote, setQuote] = useState(null);
  const [relatedQuotes, setRelatedQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (quotes.length > 0) {
      const foundQuote = quotes.find(q => q.id === id);
      setQuote(foundQuote);

      if (foundQuote?.deal_id) {
        const compared = compareQuotes(foundQuote.deal_id);
        setRelatedQuotes(compared.filter(q => q.id !== id));
      }

      setLoading(false);
    }
  }, [quotes, id]);

  const handleAccept = async () => {
    Alert.alert(
      'Accept Quote',
      'Are you sure you want to accept this quote?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          style: 'default',
          onPress: async () => {
            const result = await acceptQuote(id);
            if (result.success) {
              Alert.alert('Success', 'Quote accepted');
            } else {
              Alert.alert('Error', result.error);
            }
          },
        },
      ]
    );
  };

  const handleReject = async () => {
    Alert.alert(
      'Reject Quote',
      'Are you sure you want to reject this quote?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            const result = await rejectQuote(id);
            if (result.success) {
              Alert.alert('Success', 'Quote rejected');
            } else {
              Alert.alert('Error', result.error);
            }
          },
        },
      ]
    );
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Quote',
      'Are you sure? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteQuote(id);
            if (result.success) {
              router.back();
            } else {
              Alert.alert('Error', result.error);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  if (!quote) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#DC3545" />
          <Text style={styles.errorText}>Quote not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusConfig = STATUS_COLORS[quote.status] || STATUS_COLORS.pending;
  const isExpired = quote.valid_until && new Date(quote.valid_until) < new Date();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quote Details</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={22} color="#DC3545" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Quote Header */}
        <View style={styles.quoteHeader}>
          <View style={styles.quoteNumberRow}>
            <Text style={styles.quoteNumber}>
              {quote.quote_number || `Q-${quote.id.slice(0, 8)}`}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
              <Text style={[styles.statusText, { color: statusConfig.text }]}>
                {quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}
              </Text>
            </View>
          </View>
          <Text style={styles.quoteTotal}>${(quote.total || 0).toLocaleString()}</Text>
        </View>

        {/* Quote Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quote Information</Text>

          <View style={styles.infoRow}>
            <Ionicons name="briefcase-outline" size={20} color="#007AFF" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Deal</Text>
              <Text style={styles.infoValue}>{quote.deal?.title || 'No deal linked'}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="business-outline" size={20} color="#007AFF" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Supplier</Text>
              <Text style={styles.infoValue}>{quote.supplier?.name || 'Unknown'}</Text>
              {quote.supplier?.city && (
                <Text style={styles.infoSubtext}>{quote.supplier.city}</Text>
              )}
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color="#007AFF" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Quote Date</Text>
              <Text style={styles.infoValue}>
                {new Date(quote.quote_date).toLocaleDateString()}
              </Text>
            </View>
          </View>

          {quote.valid_until && (
            <View style={styles.infoRow}>
              <Ionicons
                name={isExpired ? "alert-circle-outline" : "time-outline"}
                size={20}
                color={isExpired ? "#DC3545" : "#007AFF"}
              />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Valid Until</Text>
                <Text style={[styles.infoValue, isExpired && styles.expiredText]}>
                  {new Date(quote.valid_until).toLocaleDateString()}
                  {isExpired && ' (Expired)'}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Pricing Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing</Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>${(quote.subtotal || 0).toLocaleString()}</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tax</Text>
            <Text style={styles.priceValue}>${(quote.tax || 0).toLocaleString()}</Text>
          </View>

          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${(quote.total || 0).toLocaleString()}</Text>
          </View>
        </View>

        {/* Notes */}
        {quote.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{quote.notes}</Text>
          </View>
        )}

        {/* Comparison */}
        {relatedQuotes.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Compare with Other Quotes</Text>
            <Text style={styles.sectionSubtitle}>
              {relatedQuotes.length} other {relatedQuotes.length === 1 ? 'quote' : 'quotes'} for this deal
            </Text>

            {relatedQuotes.map((rq, index) => {
              const priceDiff = (rq.total || 0) - (quote.total || 0);
              const isLower = priceDiff < 0;
              const isHigher = priceDiff > 0;

              return (
                <TouchableOpacity
                  key={rq.id}
                  style={styles.comparisonCard}
                  onPress={() => router.push(`/quote/${rq.id}`)}
                >
                  <View style={styles.comparisonHeader}>
                    <Text style={styles.comparisonSupplier}>{rq.supplier?.name}</Text>
                    <Text style={styles.comparisonPrice}>${(rq.total || 0).toLocaleString()}</Text>
                  </View>

                  {priceDiff !== 0 && (
                    <View style={styles.comparisonDiff}>
                      <Ionicons
                        name={isLower ? "arrow-down" : "arrow-up"}
                        size={16}
                        color={isLower ? "#34C759" : "#DC3545"}
                      />
                      <Text style={[
                        styles.comparisonDiffText,
                        { color: isLower ? "#34C759" : "#DC3545" }
                      ]}>
                        {isLower ? 'Lower by' : 'Higher by'} ${Math.abs(priceDiff).toLocaleString()}
                      </Text>
                    </View>
                  )}

                  <Text style={styles.comparisonDate}>
                    {new Date(rq.quote_date).toLocaleDateString()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Actions */}
        {quote.status === 'pending' && (
          <View style={styles.actionsSection}>
            <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text style={styles.acceptButtonText}>Accept Quote</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.rejectButton} onPress={handleReject}>
              <Ionicons name="close-circle" size={20} color="#DC3545" />
              <Text style={styles.rejectButtonText}>Reject Quote</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  deleteButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  content: {
    flex: 1,
  },
  quoteHeader: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  quoteNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  quoteNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  quoteTotal: {
    fontSize: 32,
    fontWeight: '700',
    color: '#007AFF',
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  infoSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 2,
  },
  expiredText: {
    color: '#DC3545',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  priceLabel: {
    fontSize: 16,
    color: '#666',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  totalRow: {
    borderBottomWidth: 0,
    borderTopWidth: 2,
    borderTopColor: '#007AFF',
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
  },
  notesText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
    marginTop: 8,
  },
  comparisonCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  comparisonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  comparisonSupplier: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
  },
  comparisonPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  comparisonDiff: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  comparisonDiffText: {
    fontSize: 14,
    fontWeight: '500',
  },
  comparisonDate: {
    fontSize: 13,
    color: '#666',
  },
  actionsSection: {
    padding: 20,
    gap: 12,
    marginBottom: 20,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  rejectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#DC3545',
  },
  rejectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC3545',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
});
