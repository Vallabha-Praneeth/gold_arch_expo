import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTemplates } from '../hooks/useTemplates';

const TYPE_CONFIG = {
  email: { icon: 'mail', color: '#007AFF', label: 'Email' },
  sms: { icon: 'chatbubble', color: '#34C759', label: 'SMS' },
  whatsapp: { icon: 'logo-whatsapp', color: '#25D366', label: 'WhatsApp' },
};

export function TemplateSelector({ visible, onClose, onSelect, type, variables = {} }) {
  const { templates, getByType, applyVariables, getVariables } = useTemplates();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customVariables, setCustomVariables] = useState({});
  const [step, setStep] = useState('select'); // 'select' or 'customize'

  const filteredTemplates = type ? getByType(type) : templates;

  const handleTemplateSelect = (template) => {
    const templateVars = getVariables(template);
    const missingVars = templateVars.filter(v => !variables[v]);

    if (missingVars.length > 0) {
      setSelectedTemplate(template);
      setCustomVariables(
        missingVars.reduce((acc, v) => ({ ...acc, [v]: '' }), {})
      );
      setStep('customize');
    } else {
      const applied = applyVariables(template, variables);
      onSelect({ template, ...applied });
      handleClose();
    }
  };

  const handleApply = () => {
    const allVariables = { ...variables, ...customVariables };
    const applied = applyVariables(selectedTemplate, allVariables);
    onSelect({ template: selectedTemplate, ...applied });
    handleClose();
  };

  const handleClose = () => {
    setSelectedTemplate(null);
    setCustomVariables({});
    setStep('select');
    onClose();
  };

  const renderTemplate = ({ item }) => {
    const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.email;

    return (
      <TouchableOpacity
        style={styles.templateCard}
        onPress={() => handleTemplateSelect(item)}
      >
        <View style={[styles.typeIcon, { backgroundColor: `${config.color}15` }]}>
          <Ionicons name={config.icon} size={20} color={config.color} />
        </View>
        <View style={styles.templateContent}>
          <View style={styles.templateHeader}>
            <Text style={styles.templateName}>{item.name}</Text>
            {item.isDefault && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultBadgeText}>Default</Text>
              </View>
            )}
          </View>
          <Text style={styles.templateCategory}>{item.category}</Text>
          <Text style={styles.templatePreview} numberOfLines={2}>
            {item.body}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </TouchableOpacity>
    );
  };

  const renderVariableInput = (varName) => (
    <View key={varName} style={styles.variableRow}>
      <Text style={styles.variableLabel}>
        {varName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
      </Text>
      <TextInput
        style={styles.variableInput}
        value={customVariables[varName]}
        onChangeText={(text) => setCustomVariables(prev => ({ ...prev, [varName]: text }))}
        placeholder={`Enter ${varName}`}
        placeholderTextColor="#999"
      />
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>
            {step === 'select' ? 'Select Template' : 'Customize Message'}
          </Text>
          {step === 'customize' ? (
            <TouchableOpacity onPress={handleApply}>
              <Text style={styles.applyButton}>Apply</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 60 }} />
          )}
        </View>

        {step === 'select' ? (
          <>
            {type && (
              <View style={styles.typeFilter}>
                <View style={[styles.typeTag, { backgroundColor: `${TYPE_CONFIG[type]?.color}15` }]}>
                  <Ionicons
                    name={TYPE_CONFIG[type]?.icon}
                    size={16}
                    color={TYPE_CONFIG[type]?.color}
                  />
                  <Text style={[styles.typeTagText, { color: TYPE_CONFIG[type]?.color }]}>
                    {TYPE_CONFIG[type]?.label} Templates
                  </Text>
                </View>
              </View>
            )}

            <FlatList
              data={filteredTemplates}
              renderItem={renderTemplate}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons name="document-text-outline" size={48} color="#ccc" />
                  <Text style={styles.emptyText}>No templates available</Text>
                </View>
              }
            />
          </>
        ) : (
          <View style={styles.customizeContainer}>
            <Text style={styles.customizeTitle}>Fill in the details</Text>
            <Text style={styles.customizeSubtitle}>
              These values will replace placeholders in your message
            </Text>

            <View style={styles.variablesContainer}>
              {Object.keys(customVariables).map(renderVariableInput)}
            </View>

            <View style={styles.previewSection}>
              <Text style={styles.previewLabel}>Preview</Text>
              <View style={styles.previewBox}>
                {selectedTemplate?.subject && (
                  <Text style={styles.previewSubject}>
                    {applyVariables(selectedTemplate, { ...variables, ...customVariables }).subject}
                  </Text>
                )}
                <Text style={styles.previewBody}>
                  {applyVariables(selectedTemplate, { ...variables, ...customVariables }).body}
                </Text>
              </View>
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

// Communication Panel for Quick Actions
export function CommunicationPanel({ supplier, deal, onSendEmail, onSendSMS, onSendWhatsApp, onCall }) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>Quick Actions</Text>
      <View style={styles.actionsRow}>
        {supplier?.phone && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#34C75920' }]}
              onPress={onCall}
            >
              <Ionicons name="call" size={20} color="#34C759" />
              <Text style={[styles.actionLabel, { color: '#34C759' }]}>Call</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#34C75920' }]}
              onPress={onSendSMS}
            >
              <Ionicons name="chatbubble" size={20} color="#34C759" />
              <Text style={[styles.actionLabel, { color: '#34C759' }]}>SMS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#25D36620' }]}
              onPress={onSendWhatsApp}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
              <Text style={[styles.actionLabel, { color: '#25D366' }]}>WhatsApp</Text>
            </TouchableOpacity>
          </>
        )}

        {supplier?.email && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#007AFF20' }]}
            onPress={onSendEmail}
          >
            <Ionicons name="mail" size={20} color="#007AFF" />
            <Text style={[styles.actionLabel, { color: '#007AFF' }]}>Email</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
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
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
    width: 60,
  },
  applyButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    width: 60,
    textAlign: 'right',
  },
  typeFilter: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  typeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  typeTagText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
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
    width: 40,
    height: 40,
    borderRadius: 10,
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
    gap: 8,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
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
  templateCategory: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
    marginTop: 2,
  },
  templatePreview: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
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
  },
  // Customize step styles
  customizeContainer: {
    flex: 1,
    padding: 20,
  },
  customizeTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  customizeSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  variablesContainer: {
    gap: 16,
    marginBottom: 24,
  },
  variableRow: {
    gap: 8,
  },
  variableLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  variableInput: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  previewSection: {
    flex: 1,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  previewBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
    flex: 1,
  },
  previewSubject: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  previewBody: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  // Communication Panel styles
  panel: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 4,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
