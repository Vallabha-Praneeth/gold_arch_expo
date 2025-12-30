import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TEMPLATES_KEY = 'goldarch_communication_templates';

// Default templates with variable placeholders
const DEFAULT_TEMPLATES = [
  {
    id: 'quote_request',
    name: 'Quote Request',
    category: 'quote',
    subject: 'Quote Request - {{projectName}}',
    body: `Dear {{contactPerson}},

I hope this message finds you well. We are working on a project and would like to request a quote for the following:

Project: {{projectName}}
Items/Materials: {{items}}

Please provide your best pricing including:
- Unit prices
- Minimum order quantities
- Delivery timeline
- Payment terms

We would appreciate receiving the quote by {{deadline}}.

Thank you for your time.

Best regards,
{{senderName}}
Gold.Arch`,
    type: 'email',
    isDefault: true,
  },
  {
    id: 'follow_up',
    name: 'Follow Up',
    category: 'follow_up',
    subject: 'Following Up - {{dealTitle}}',
    body: `Dear {{contactPerson}},

I wanted to follow up on our previous conversation regarding {{dealTitle}}.

Do you have any updates or questions I can help address?

Looking forward to hearing from you.

Best regards,
{{senderName}}`,
    type: 'email',
    isDefault: true,
  },
  {
    id: 'meeting_request',
    name: 'Meeting Request',
    category: 'meeting',
    subject: 'Meeting Request - {{topic}}',
    body: `Dear {{contactPerson}},

I would like to schedule a meeting to discuss {{topic}}.

Would you be available on {{proposedDate}} at {{proposedTime}}?

Please let me know what works best for you.

Best regards,
{{senderName}}`,
    type: 'email',
    isDefault: true,
  },
  {
    id: 'thank_you',
    name: 'Thank You',
    category: 'general',
    subject: 'Thank You - {{supplierName}}',
    body: `Dear {{contactPerson}},

Thank you for your recent quote/assistance regarding {{topic}}.

We appreciate your prompt response and competitive pricing. We will review the details and get back to you shortly.

Best regards,
{{senderName}}`,
    type: 'email',
    isDefault: true,
  },
  {
    id: 'sms_reminder',
    name: 'Quick Reminder',
    category: 'reminder',
    body: `Hi {{contactPerson}}, this is {{senderName}} from Gold.Arch. Just a quick reminder about {{topic}}. Please call back at your convenience. Thanks!`,
    type: 'sms',
    isDefault: true,
  },
  {
    id: 'sms_quote_request',
    name: 'Quote Request (SMS)',
    category: 'quote',
    body: `Hi {{contactPerson}}, this is {{senderName}} from Gold.Arch. We need a quote for {{items}}. Can you send pricing to our email? Thanks!`,
    type: 'sms',
    isDefault: true,
  },
  {
    id: 'whatsapp_intro',
    name: 'WhatsApp Intro',
    category: 'general',
    body: `Hi {{contactPerson}}, this is {{senderName}} from Gold.Arch. We're interested in your products/services. Would love to discuss a potential collaboration. When would be a good time to talk?`,
    type: 'whatsapp',
    isDefault: true,
  },
];

export function useTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load templates from storage
  const loadTemplates = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(TEMPLATES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults (in case new defaults were added)
        const defaultIds = DEFAULT_TEMPLATES.map(t => t.id);
        const customTemplates = parsed.filter(t => !t.isDefault);
        setTemplates([...DEFAULT_TEMPLATES, ...customTemplates]);
      } else {
        setTemplates(DEFAULT_TEMPLATES);
        await AsyncStorage.setItem(TEMPLATES_KEY, JSON.stringify(DEFAULT_TEMPLATES));
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      setTemplates(DEFAULT_TEMPLATES);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  // Save templates to storage
  const saveTemplates = async (newTemplates) => {
    try {
      await AsyncStorage.setItem(TEMPLATES_KEY, JSON.stringify(newTemplates));
      setTemplates(newTemplates);
    } catch (error) {
      console.error('Error saving templates:', error);
    }
  };

  // Create a new template
  const createTemplate = async (templateData) => {
    const newTemplate = {
      ...templateData,
      id: `custom_${Date.now()}`,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };
    const updatedTemplates = [...templates, newTemplate];
    await saveTemplates(updatedTemplates);
    return { success: true, data: newTemplate };
  };

  // Update an existing template
  const updateTemplate = async (id, updates) => {
    const updatedTemplates = templates.map(t =>
      t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
    );
    await saveTemplates(updatedTemplates);
    return { success: true };
  };

  // Delete a template (only custom ones)
  const deleteTemplate = async (id) => {
    const template = templates.find(t => t.id === id);
    if (template?.isDefault) {
      return { success: false, error: 'Cannot delete default templates' };
    }
    const updatedTemplates = templates.filter(t => t.id !== id);
    await saveTemplates(updatedTemplates);
    return { success: true };
  };

  // Get templates by type (email, sms, whatsapp)
  const getByType = (type) => {
    return templates.filter(t => t.type === type);
  };

  // Get templates by category
  const getByCategory = (category) => {
    return templates.filter(t => t.category === category);
  };

  // Replace variables in template
  const applyVariables = (template, variables) => {
    let subject = template.subject || '';
    let body = template.body || '';

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(placeholder, value || '');
      body = body.replace(placeholder, value || '');
    });

    return { subject, body };
  };

  // Get available variable placeholders from a template
  const getVariables = (template) => {
    const text = (template.subject || '') + (template.body || '');
    const matches = text.match(/{{(\w+)}}/g) || [];
    return [...new Set(matches.map(m => m.replace(/{{|}}/g, '')))];
  };

  // Reset to default templates
  const resetToDefaults = async () => {
    await saveTemplates(DEFAULT_TEMPLATES);
    return { success: true };
  };

  const emailTemplates = templates.filter(t => t.type === 'email');
  const smsTemplates = templates.filter(t => t.type === 'sms');
  const whatsappTemplates = templates.filter(t => t.type === 'whatsapp');
  const customTemplates = templates.filter(t => !t.isDefault);

  const categories = [...new Set(templates.map(t => t.category))];

  return {
    templates,
    loading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    getByType,
    getByCategory,
    applyVariables,
    getVariables,
    resetToDefaults,
    refresh: loadTemplates,
    emailTemplates,
    smsTemplates,
    whatsappTemplates,
    customTemplates,
    categories,
  };
}
