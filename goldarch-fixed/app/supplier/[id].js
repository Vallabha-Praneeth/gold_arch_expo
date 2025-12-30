import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  Image,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useSuppliers } from '../../hooks/useSuppliers';
import { useSupplierUpdate } from '../../hooks/useSupplierUpdate';
import { useCommunication } from '../../hooks/useCommunication';
import { useTemplates } from '../../hooks/useTemplates';
import { useRatingHistory } from '../../hooks/useRatingHistory';
import { useTheme } from '../../hooks/useTheme';
import { Rating, RatingDisplay } from '../../components/Rating';
import { SupplierNotes } from '../../components/SupplierNotes';
import { TemplateSelector } from '../../components/TemplateSelector';
import { RatingHistoryList, RatingHistoryCompact } from '../../components/RatingHistory';

// Skeleton loading component
function LoadingSkeleton() {
  return (
    <View style={styles.skeletonContainer} accessibilityLabel="Loading supplier details">
      <View style={styles.skeletonName} />
      <View style={styles.skeletonBadge} />
      <View style={styles.skeletonSection}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={styles.skeletonRow}>
            <View style={styles.skeletonLabel} />
            <View style={styles.skeletonValue} />
          </View>
        ))}
      </View>
    </View>
  );
}

export default function SupplierDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors } = useTheme();
  const { getById, loading, refresh } = useSuppliers();
  const { uploading, updating, updateRating, uploadLogo, toggleVerified, toggleFeatured } = useSupplierUpdate();
  const { sendEmail, sendSMS, sendWhatsApp, makeCall, sending } = useCommunication();
  const { applyVariables } = useTemplates();
  const { addRatingEntry, getSupplierHistory } = useRatingHistory();

  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [tempRating, setTempRating] = useState(0);
  const [ratingNotes, setRatingNotes] = useState('');

  // Communication state
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [templateType, setTemplateType] = useState(null); // 'email', 'sms', 'whatsapp'

  const decodedId = decodeURIComponent(id || '');
  const supplier = getById(decodedId);

  const handleBack = () => {
    router.back();
  };

  const handleCall = () => {
    if (!supplier || !supplier.phone) {
      Alert.alert('No Phone', 'Phone number not available');
      return;
    }
    const phoneNumber = supplier.phone
      .split('\n')[0]
      .replace(/[^0-9+]/g, '');
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleEmail = () => {
    if (!supplier || !supplier.email) {
      Alert.alert('No Email', 'Email address not available');
      return;
    }
    Linking.openURL(`mailto:${supplier.email}`);
  };

  const handleWebsite = async () => {
    if (!supplier || !supplier.website) {
      Alert.alert('No Website', 'Website not available');
      return;
    }
    const url = supplier.website.split('\n')[0].trim();
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch (error) {
      Alert.alert('Error', 'Could not open website');
    }
  };

  const handleCatalog = async () => {
    if (!supplier || !supplier.catalogUrl) {
      Alert.alert('No Catalog', 'Catalog PDF not available');
      return;
    }
    try {
      await WebBrowser.openBrowserAsync(supplier.catalogUrl);
    } catch (error) {
      Alert.alert('Error', 'Could not open catalog');
    }
  };

  const handleUploadLogo = async () => {
    if (!supplier) return;
    const result = await uploadLogo(supplier.id);
    if (result.success) {
      Alert.alert('Success', 'Logo uploaded successfully');
      refresh();
    }
  };

  const handleRating = () => {
    if (!supplier) return;
    setTempRating(supplier.ownerRating || 0);
    setRatingNotes(supplier.ownerRatingNotes || '');
    setShowRatingModal(true);
  };

  const saveRating = async () => {
    if (!supplier) return;
    const previousRating = supplier.ownerRating || null;
    const result = await updateRating(supplier.id, tempRating, ratingNotes);
    if (result.success) {
      // Log to rating history
      await addRatingEntry(
        supplier.id,
        supplier.name,
        tempRating,
        ratingNotes,
        previousRating
      );
      setShowRatingModal(false);
      Alert.alert('Success', 'Rating updated successfully');
      refresh();
    }
  };

  const handleToggleVerified = async () => {
    if (!supplier) return;
    const result = await toggleVerified(supplier.id, supplier.verified);
    if (result.success) {
      refresh();
    }
  };

  const handleToggleFeatured = async () => {
    if (!supplier) return;
    const result = await toggleFeatured(supplier.id, supplier.featured);
    if (result.success) {
      refresh();
    }
  };

  // Communication handlers
  const getTemplateVariables = () => ({
    contactPerson: supplier?.contactPerson || '',
    supplierName: supplier?.name || '',
    senderName: 'Gold.Arch Team', // Could be from user profile
  });

  const handleEmailWithTemplate = () => {
    setTemplateType('email');
    setShowTemplateSelector(true);
  };

  const handleSMSWithTemplate = () => {
    setTemplateType('sms');
    setShowTemplateSelector(true);
  };

  const handleWhatsAppWithTemplate = () => {
    setTemplateType('whatsapp');
    setShowTemplateSelector(true);
  };

  const handleTemplateSelect = async ({ template, subject, body }) => {
    if (!supplier) return;

    if (templateType === 'email' && supplier.email) {
      await sendEmail({
        to: supplier.email,
        subject: subject || 'Message from Gold.Arch',
        body,
        supplierId: supplier.id,
        supplierName: supplier.name,
      });
    } else if (templateType === 'sms' && supplier.phone) {
      await sendSMS({
        to: supplier.phone,
        body,
        supplierId: supplier.id,
        supplierName: supplier.name,
      });
    } else if (templateType === 'whatsapp' && supplier.phone) {
      await sendWhatsApp({
        to: supplier.phone,
        body,
        supplierId: supplier.id,
        supplierName: supplier.name,
      });
    }
  };

  const handleQuickCall = async () => {
    if (!supplier?.phone) return;
    await makeCall({
      to: supplier.phone,
      supplierId: supplier.id,
      supplierName: supplier.name,
    });
  };

  if (loading && !supplier) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="chevron-back" size={24} color="#007AFF" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        </View>
        <LoadingSkeleton />
      </SafeAreaView>
    );
  }

  if (!supplier) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="chevron-back" size={24} color="#007AFF" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer} accessibilityLabel="Supplier not found">
          <Ionicons name="alert-circle-outline" size={48} color="#ccc" />
          <Text style={styles.errorText}>Supplier not found</Text>
        </View>
      </SafeAreaView>
    );
  }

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
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo and Header */}
        <View style={styles.headerSection}>
          <TouchableOpacity onPress={handleUploadLogo} style={styles.logoContainer} disabled={uploading}>
            {supplier.logoUrl ? (
              <Image source={{ uri: supplier.logoUrl }} style={styles.logo} />
            ) : (
              <View style={styles.logoPlaceholder}>
                {uploading ? (
                  <ActivityIndicator size="small" color="#007AFF" />
                ) : (
                  <Ionicons name="camera" size={32} color="#999" />
                )}
              </View>
            )}
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <Text style={styles.name} accessibilityRole="header">
              {supplier.name}
            </Text>
            <View style={styles.badgesRow}>
              {supplier.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
              {supplier.featured && (
                <View style={styles.featuredBadge}>
                  <Ionicons name="star" size={16} color="#FFB800" />
                  <Text style={styles.featuredText}>Featured</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {supplier.category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{supplier.category}</Text>
          </View>
        )}

        {/* Rating Section */}
        <View style={[styles.ratingSection, { backgroundColor: colors.cardBackground }]}>
          <TouchableOpacity onPress={handleRating}>
            <View style={styles.ratingHeader}>
              <Text style={[styles.ratingTitle, { color: colors.text }]}>Your Rating</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.primary} />
            </View>
            {supplier.ownerRating ? (
              <View>
                <RatingDisplay rating={supplier.ownerRating} />
                {supplier.ownerRatingNotes && (
                  <Text style={[styles.ratingNotesPreview, { color: colors.textSecondary }]} numberOfLines={2}>
                    {supplier.ownerRatingNotes}
                  </Text>
                )}
              </View>
            ) : (
              <Text style={[styles.noRatingText, { color: colors.textMuted }]}>Tap to add rating</Text>
            )}
          </TouchableOpacity>
          {getSupplierHistory(supplier.id).length > 0 && (
            <TouchableOpacity
              style={[styles.historyButton, { borderTopColor: colors.border }]}
              onPress={() => setShowHistoryModal(true)}
            >
              <Ionicons name="time-outline" size={16} color={colors.primary} />
              <Text style={[styles.historyButtonText, { color: colors.primary }]}>
                View Rating History ({getSupplierHistory(supplier.id).length})
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Admin Actions */}
        <View style={styles.adminActions}>
          <TouchableOpacity
            style={styles.adminButton}
            onPress={handleToggleVerified}
            disabled={updating}
          >
            <Ionicons
              name={supplier.verified ? "checkmark-circle" : "checkmark-circle-outline"}
              size={20}
              color={supplier.verified ? "#34C759" : "#666"}
            />
            <Text style={styles.adminButtonText}>
              {supplier.verified ? "Verified" : "Mark Verified"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.adminButton}
            onPress={handleToggleFeatured}
            disabled={updating}
          >
            <Ionicons
              name={supplier.featured ? "star" : "star-outline"}
              size={20}
              color={supplier.featured ? "#FFB800" : "#666"}
            />
            <Text style={styles.adminButtonText}>
              {supplier.featured ? "Featured" : "Mark Featured"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.adminButton}
            onPress={() => setShowNotesModal(true)}
          >
            <Ionicons name="document-text-outline" size={20} color="#007AFF" />
            <Text style={styles.adminButtonText}>Notes</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          {supplier.contactPerson && (
            <DetailRow
              icon="person-outline"
              label="Contact Person"
              value={supplier.contactPerson}
            />
          )}
          {supplier.phone && (
            <DetailRow
              icon="call-outline"
              label="Phone"
              value={supplier.phone}
            />
          )}
          {supplier.email && (
            <DetailRow
              icon="mail-outline"
              label="Email"
              value={supplier.email}
            />
          )}
          {supplier.city && (
            <DetailRow
              icon="location-outline"
              label="City"
              value={supplier.city}
            />
          )}
          {supplier.products && (
            <DetailRow
              icon="cube-outline"
              label="Products"
              value={supplier.products}
            />
          )}
          {supplier.catalogUrl && (
            <DetailRow
              icon="document-outline"
              label="Catalog"
              value="PDF Available"
            />
          )}
          {supplier.website && (
            <DetailRow
              icon="globe-outline"
              label="Website"
              value={supplier.website}
            />
          )}
          {supplier.comments && (
            <DetailRow
              icon="chatbubble-outline"
              label="Comments"
              value={supplier.comments}
            />
          )}
        </View>

        <Text style={styles.actionsTitle}>Quick Communication</Text>
        <View style={styles.communicationGrid}>
          <TouchableOpacity
            style={[styles.commButton, !supplier.phone && styles.commButtonDisabled]}
            onPress={handleQuickCall}
            disabled={!supplier.phone || sending}
          >
            <View style={[styles.commIcon, { backgroundColor: '#34C75920' }]}>
              <Ionicons name="call" size={22} color="#34C759" />
            </View>
            <Text style={styles.commLabel}>Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.commButton, !supplier.phone && styles.commButtonDisabled]}
            onPress={handleSMSWithTemplate}
            disabled={!supplier.phone || sending}
          >
            <View style={[styles.commIcon, { backgroundColor: '#34C75920' }]}>
              <Ionicons name="chatbubble" size={22} color="#34C759" />
            </View>
            <Text style={styles.commLabel}>SMS</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.commButton, !supplier.phone && styles.commButtonDisabled]}
            onPress={handleWhatsAppWithTemplate}
            disabled={!supplier.phone || sending}
          >
            <View style={[styles.commIcon, { backgroundColor: '#25D36620' }]}>
              <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
            </View>
            <Text style={styles.commLabel}>WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.commButton, !supplier.email && styles.commButtonDisabled]}
            onPress={handleEmailWithTemplate}
            disabled={!supplier.email || sending}
          >
            <View style={[styles.commIcon, { backgroundColor: '#007AFF20' }]}>
              <Ionicons name="mail" size={22} color="#007AFF" />
            </View>
            <Text style={styles.commLabel}>Email</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.actionsTitle}>Other Actions</Text>
        <View style={styles.buttonContainer}>
          <ActionButton
            icon="globe"
            title="Open Website"
            onPress={handleWebsite}
            disabled={!supplier.website}
            color="#5856D6"
          />
          <ActionButton
            icon="document-text"
            title="View Catalog PDF"
            onPress={handleCatalog}
            disabled={!supplier.catalogUrl}
            color="#FF9500"
          />
        </View>
      </ScrollView>

      {/* Rating Modal */}
      <Modal
        visible={showRatingModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRatingModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowRatingModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Rate Supplier</Text>
            <TouchableOpacity onPress={saveRating} disabled={updating || tempRating === 0}>
              <Text style={[styles.modalSave, (updating || tempRating === 0) && styles.modalSaveDisabled]}>
                Save
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <Text style={styles.ratingLabel}>Rating</Text>
            <Rating
              rating={tempRating}
              onRatingChange={setTempRating}
              size={40}
            />
            <Text style={styles.ratingValue}>{tempRating.toFixed(1)} / 5.0</Text>

            <Text style={styles.notesLabel}>Notes (Optional)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add notes about this supplier..."
              value={ratingNotes}
              onChangeText={setRatingNotes}
              multiline
              maxLength={500}
            />
          </View>
        </SafeAreaView>
      </Modal>

      {/* Notes Modal */}
      <Modal
        visible={showNotesModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNotesModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowNotesModal(false)}>
              <Text style={styles.modalCancel}>Done</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Supplier Notes</Text>
            <View style={{ width: 60 }} />
          </View>
          <View style={styles.modalContentNotes}>
            <SupplierNotes supplierId={supplier.id} />
          </View>
        </SafeAreaView>
      </Modal>

      {/* Template Selector Modal */}
      <TemplateSelector
        visible={showTemplateSelector}
        onClose={() => setShowTemplateSelector(false)}
        onSelect={handleTemplateSelect}
        type={templateType}
        variables={getTemplateVariables()}
      />

      {/* Rating History Modal */}
      <Modal
        visible={showHistoryModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowHistoryModal(false)}>
              <Text style={[styles.modalCancel, { color: colors.primary }]}>Done</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Rating History</Text>
            <View style={{ width: 60 }} />
          </View>
          <ScrollView style={styles.modalContentNotes}>
            <RatingHistoryList supplierId={supplier?.id} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <View
      style={styles.detailRow}
      accessible={true}
      accessibilityLabel={`${label}: ${value}`}
    >
      <View style={styles.detailIconContainer}>
        <Ionicons name={icon} size={18} color="#666" />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} selectable={true}>{value}</Text>
      </View>
    </View>
  );
}

function ActionButton({ icon, title, onPress, disabled, color }) {
  return (
    <TouchableOpacity
      style={[
        styles.actionButton,
        { backgroundColor: disabled ? '#e9ecef' : color },
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      accessibilityHint={disabled ? 'Not available' : `Tap to ${title.toLowerCase()}`}
    >
      <Ionicons
        name={icon}
        size={20}
        color={disabled ? '#adb5bd' : '#fff'}
        style={styles.actionButtonIcon}
      />
      <Text style={[
        styles.actionButtonText,
        { color: disabled ? '#adb5bd' : '#fff' }
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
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
    paddingVertical: 8,
    marginLeft: -8,
  },
  backText: {
    fontSize: 17,
    color: '#007AFF',
    marginLeft: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  categoryBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 24,
  },
  categoryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  detailIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#868e96',
    textTransform: 'uppercase',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 16,
    color: '#1a1a1a',
    lineHeight: 22,
  },
  actionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 14,
    marginTop: 8,
  },
  communicationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  commButton: {
    width: '22%',
    alignItems: 'center',
    paddingVertical: 12,
  },
  commButtonDisabled: {
    opacity: 0.4,
  },
  commIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  commLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  buttonContainer: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  actionButtonIcon: {
    marginRight: 10,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  // Skeleton styles
  skeletonContainer: {
    paddingHorizontal: 20,
  },
  skeletonName: {
    width: '80%',
    height: 28,
    borderRadius: 6,
    backgroundColor: '#e9ecef',
    marginBottom: 12,
  },
  skeletonBadge: {
    width: 100,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e9ecef',
    marginBottom: 24,
  },
  skeletonSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  skeletonRow: {
    marginBottom: 18,
  },
  skeletonLabel: {
    width: '30%',
    height: 12,
    borderRadius: 4,
    backgroundColor: '#e9ecef',
    marginBottom: 8,
  },
  skeletonValue: {
    width: '70%',
    height: 16,
    borderRadius: 4,
    backgroundColor: '#e9ecef',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 12,
  },
  // New styles for enhanced features
  headerSection: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  logoContainer: {
    marginRight: 16,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  headerRight: {
    flex: 1,
    justifyContent: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F8F0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#34C759',
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  featuredText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFB800',
  },
  ratingSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
    gap: 6,
  },
  historyButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  ratingNotesPreview: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
  noRatingText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  adminActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  adminButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  adminButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  // Modal styles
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
  modalSaveDisabled: {
    color: '#ccc',
  },
  modalContent: {
    padding: 20,
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  ratingValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginTop: 16,
    marginBottom: 32,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  notesInput: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
    minHeight: 120,
    textAlignVertical: 'top',
  },
  modalContentNotes: {
    flex: 1,
    padding: 20,
  },
});
