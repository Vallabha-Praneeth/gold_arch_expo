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
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTemplates } from '../hooks/useTemplates';

const TYPE_CONFIG = {
  email: { icon: 'mail', color: '#007AFF', label: 'Email' },
  sms: { icon: 'chatbubble', color: '#34C759', label: 'SMS' },
  whatsapp: { icon: 'logo-whatsapp', color: '#25D366', label: 'WhatsApp' },
};

const CATEGORIES = ['quote', 'follow_up', 'meeting', 'general', 'reminder', 'custom'];

export default function TemplatesScreen() {
  const router = useRouter();
  const {
    templates,
    loading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    resetToDefaults,
    refresh,
    emailTemplates,
    smsTemplates,
    whatsappTemplates,
    customTemplates,
  } = useTemplates();

  const [filter, setFilter] = useState('all'); // 'all', 'email', 'sms', 'whatsapp', 'custom'
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'general',
    type: 'email',
    subject: '',
    body: '',
  });

  const filteredTemplates = () => {
    switch (filter) {
      case 'email':
        return emailTemplates;
      case 'sms':
        return smsTemplates;
      case 'whatsapp':
        return whatsappTemplates;
      case 'custom':
        return customTemplates;
      default:
        return templates;
    }
  };

  const handleCreateNew = () => {
    setEditingTemplate(null);
    setFormData({
      name: '',
      category: 'general',
      type: 'email',
      subject: '',
      body: '',
    });
    setShowModal(true);
  };

  const handleEdit = (template) => {
    if (template.isDefault) {
      Alert.alert(
        'Default Template',
        'Default templates cannot be edited. Would you like to create a copy?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Create Copy',
            onPress: () => {
              setEditingTemplate(null);
              setFormData({
                name: `${template.name} (Copy)`,
                category: template.category,
                type: template.type,
                subject: template.subject || '',
                body: template.body || '',
              });
              setShowModal(true);
            },
          },
        ]
      );
      return;
    }

    setEditingTemplate(template);
    setFormData({
      name: template.name,
      category: template.category,
      type: template.type,
      subject: template.subject || '',
      body: template.body || '',
    });
    setShowModal(true);
  };

  const handleDelete = (template) => {
    if (template.isDefault) {
      Alert.alert('Cannot Delete', 'Default templates cannot be deleted.');
      return;
    }

    Alert.alert(
      'Delete Template',
      `Are you sure you want to delete "${template.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteTemplate(template.id);
            if (!result.success) {
              Alert.alert('Error', 'Could not delete template');
            }
          },
        },
      ]
    );
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Template name is required');
      return;
    }
    if (!formData.body.trim()) {
      Alert.alert('Error', 'Template body is required');
      return;
    }

    if (editingTemplate) {
      await updateTemplate(editingTemplate.id, formData);
    } else {
      await createTemplate(formData);
    }

    setShowModal(false);
    setEditingTemplate(null);
  };

  const handleResetDefaults = () => {
    Alert.alert(
      'Reset Templates',
      'This will restore all default templates. Your custom templates will be kept. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: async () => {
            await resetToDefaults();
            refresh();
          },
        },
      ]
    );
  };

  const renderTemplate = ({ item }) => {
    const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.email;

    return (
      <TouchableOpacity
        style={styles.templateCard}
        onPress={() => handleEdit(item)}
        onLongPress={() => handleDelete(item)}
      >
        <View style={[styles.typeIcon, { backgroundColor: `${config.color}15` }]}>
          <Ionicons name={config.icon} size={20} color={config.color} />
        </View>
        <View style={styles.templateContent}>
          <View style={styles.templateHeader}>
            <Text style={styles.templateName}>{item.name}</Text>
            <View style={styles.badges}>
              {item.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>Default</Text>
                </View>
              )}
              <View style={[styles.categoryBadge, { backgroundColor: `${config.color}15` }]}>
                <Text style={[styles.categoryBadgeText, { color: config.color }]}>
                  {item.category}
                </Text>
              </View>
            </View>
          </View>
          {item.subject && (
            <Text style={styles.templateSubject} numberOfLines={1}>
              Subject: {item.subject}
            </Text>
          )}
          <Text style={styles.templatePreview} numberOfLines={2}>
            {item.body}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </TouchableOpacity>
    );
  };

  const FilterButton = ({ filterType, label, count }) => (
    <TouchableOpacity
      style={[styles.filterButton, filter === filterType && styles.filterButtonActive]}
      onPress={() => setFilter(filterType)}
    >
      <Text style={[styles.filterButtonText, filter === filterType && styles.filterButtonTextActive]}>
        {label} ({count})
      </Text>
    </TouchableOpacity>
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
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleResetDefaults} style={styles.resetButton}>
            <Ionicons name="refresh" size={20} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleCreateNew} style={styles.addButton}>
            <Ionicons name="add" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.title}>Communication Templates</Text>
      <Text style={styles.subtitle}>
        Templates for emails, SMS, and WhatsApp messages
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        <FilterButton filterType="all" label="All" count={templates.length} />
        <FilterButton filterType="email" label="Email" count={emailTemplates.length} />
        <FilterButton filterType="sms" label="SMS" count={smsTemplates.length} />
        <FilterButton filterType="whatsapp" label="WhatsApp" count={whatsappTemplates.length} />
        <FilterButton filterType="custom" label="Custom" count={customTemplates.length} />
      </ScrollView>

      <FlatList
        data={filteredTemplates()}
        renderItem={renderTemplate}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#007AFF" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No templates found</Text>
            <TouchableOpacity style={styles.createButton} onPress={handleCreateNew}>
              <Text style={styles.createButtonText}>Create Template</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Create/Edit Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingTemplate ? 'Edit Template' : 'New Template'}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Template Name *</Text>
              <TextInput
                style={styles.formInput}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="e.g., Quote Request, Follow Up"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Type</Text>
              <View style={styles.typeSelector}>
                {Object.entries(TYPE_CONFIG).map(([type, config]) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      formData.type === type && { backgroundColor: `${config.color}15`, borderColor: config.color }
                    ]}
                    onPress={() => setFormData({ ...formData, type })}
                  >
                    <Ionicons
                      name={config.icon}
                      size={18}
                      color={formData.type === type ? config.color : '#666'}
                    />
                    <Text style={[
                      styles.typeOptionText,
                      formData.type === type && { color: config.color }
                    ]}>
                      {config.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categorySelector}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryOption,
                        formData.category === cat && styles.categoryOptionActive
                      ]}
                      onPress={() => setFormData({ ...formData, category: cat })}
                    >
                      <Text style={[
                        styles.categoryOptionText,
                        formData.category === cat && styles.categoryOptionTextActive
                      ]}>
                        {cat.replace('_', ' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {formData.type === 'email' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Subject Line</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.subject}
                  onChangeText={(text) => setFormData({ ...formData, subject: text })}
                  placeholder="e.g., Quote Request - {{projectName}}"
                  placeholderTextColor="#999"
                />
              </View>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Message Body *</Text>
              <TextInput
                style={[styles.formInput, styles.formTextarea]}
                value={formData.body}
                onChangeText={(text) => setFormData({ ...formData, body: text })}
                placeholder="Enter your message template..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={10}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.helpSection}>
              <Text style={styles.helpTitle}>Available Variables</Text>
              <Text style={styles.helpText}>
                Use these placeholders in your template. They will be replaced with actual values when sending:
              </Text>
              <View style={styles.variablesList}>
                <Text style={styles.variableItem}>{'{{contactPerson}}'} - Contact name</Text>
                <Text style={styles.variableItem}>{'{{supplierName}}'} - Supplier company</Text>
                <Text style={styles.variableItem}>{'{{projectName}}'} - Project name</Text>
                <Text style={styles.variableItem}>{'{{dealTitle}}'} - Deal title</Text>
                <Text style={styles.variableItem}>{'{{items}}'} - Items/materials</Text>
                <Text style={styles.variableItem}>{'{{deadline}}'} - Deadline date</Text>
                <Text style={styles.variableItem}>{'{{senderName}}'} - Your name</Text>
                <Text style={styles.variableItem}>{'{{topic}}'} - Topic/subject</Text>
              </View>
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
    paddingVertical: 8,
    marginLeft: -8,
  },
  backText: {
    fontSize: 17,
    color: '#007AFF',
    marginLeft: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resetButton: {
    padding: 8,
  },
  addButton: {
    padding: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  templateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  templateContent: {
    flex: 1,
  },
  templateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
  },
  defaultBadge: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  templateSubject: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  templatePreview: {
    fontSize: 13,
    color: '#999',
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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
    backgroundColor: '#fff',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalContent: {
    flex: 1,
    padding: 20,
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
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
    color: '#1a1a1a',
  },
  formTextarea: {
    minHeight: 200,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#fff',
    gap: 6,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  categorySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  categoryOptionActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  categoryOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    textTransform: 'capitalize',
  },
  categoryOptionTextActive: {
    color: '#fff',
  },
  helpSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 40,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  variablesList: {
    gap: 6,
  },
  variableItem: {
    fontSize: 13,
    color: '#007AFF',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
