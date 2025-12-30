import { useState, useCallback } from 'react';
import { Linking, Alert, Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'goldarch_communication_history';
const MAX_HISTORY_ITEMS = 100;

export function useCommunication() {
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Load communication history
  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const stored = await AsyncStorage.getItem(HISTORY_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Save to history
  const saveToHistory = async (entry) => {
    try {
      const newEntry = {
        ...entry,
        id: `comm_${Date.now()}`,
        timestamp: new Date().toISOString(),
      };
      const stored = await AsyncStorage.getItem(HISTORY_KEY);
      const existing = stored ? JSON.parse(stored) : [];
      const updated = [newEntry, ...existing].slice(0, MAX_HISTORY_ITEMS);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      setHistory(updated);
      return newEntry;
    } catch (error) {
      console.error('Error saving to history:', error);
    }
  };

  // Log communication as activity (for deals)
  const logActivity = async (dealId, type, description, metadata = {}) => {
    if (!dealId) return;
    try {
      await supabase.from('activities').insert([{
        deal_id: dealId,
        activity_type: type,
        description,
        metadata,
      }]);
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  // Send email
  const sendEmail = async ({ to, subject, body, supplierId, supplierName, dealId }) => {
    setSending(true);
    try {
      const mailtoUrl = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const canOpen = await Linking.canOpenURL(mailtoUrl);

      if (!canOpen) {
        Alert.alert('Error', 'No email app available');
        return { success: false, error: 'No email app' };
      }

      await Linking.openURL(mailtoUrl);

      // Save to history
      await saveToHistory({
        type: 'email',
        to,
        subject,
        body,
        supplierId,
        supplierName,
        dealId,
      });

      // Log activity if deal is provided
      if (dealId) {
        await logActivity(dealId, 'email', `Email sent to ${supplierName || to}: ${subject}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error sending email:', error);
      Alert.alert('Error', 'Could not open email app');
      return { success: false, error };
    } finally {
      setSending(false);
    }
  };

  // Send SMS
  const sendSMS = async ({ to, body, supplierId, supplierName, dealId }) => {
    setSending(true);
    try {
      const phoneNumber = to.replace(/[^0-9+]/g, '');
      const smsUrl = Platform.OS === 'ios'
        ? `sms:${phoneNumber}&body=${encodeURIComponent(body)}`
        : `sms:${phoneNumber}?body=${encodeURIComponent(body)}`;

      const canOpen = await Linking.canOpenURL(smsUrl);

      if (!canOpen) {
        Alert.alert('Error', 'SMS not available on this device');
        return { success: false, error: 'SMS not available' };
      }

      await Linking.openURL(smsUrl);

      // Save to history
      await saveToHistory({
        type: 'sms',
        to: phoneNumber,
        body,
        supplierId,
        supplierName,
        dealId,
      });

      // Log activity
      if (dealId) {
        await logActivity(dealId, 'note', `SMS sent to ${supplierName || phoneNumber}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error sending SMS:', error);
      Alert.alert('Error', 'Could not open SMS app');
      return { success: false, error };
    } finally {
      setSending(false);
    }
  };

  // Send WhatsApp message
  const sendWhatsApp = async ({ to, body, supplierId, supplierName, dealId }) => {
    setSending(true);
    try {
      // Clean phone number - remove spaces and special chars, keep + for country code
      let phoneNumber = to.replace(/[^0-9+]/g, '');
      // Remove leading + for WhatsApp URL
      if (phoneNumber.startsWith('+')) {
        phoneNumber = phoneNumber.substring(1);
      }

      const whatsappUrl = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(body)}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl);

      if (!canOpen) {
        // Try web version
        const webUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(body)}`;
        await Linking.openURL(webUrl);
      } else {
        await Linking.openURL(whatsappUrl);
      }

      // Save to history
      await saveToHistory({
        type: 'whatsapp',
        to: phoneNumber,
        body,
        supplierId,
        supplierName,
        dealId,
      });

      // Log activity
      if (dealId) {
        await logActivity(dealId, 'note', `WhatsApp message sent to ${supplierName || phoneNumber}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error sending WhatsApp:', error);
      Alert.alert('Error', 'Could not open WhatsApp');
      return { success: false, error };
    } finally {
      setSending(false);
    }
  };

  // Make a phone call
  const makeCall = async ({ to, supplierId, supplierName, dealId }) => {
    setSending(true);
    try {
      const phoneNumber = to.replace(/[^0-9+]/g, '');
      const callUrl = `tel:${phoneNumber}`;

      const canOpen = await Linking.canOpenURL(callUrl);

      if (!canOpen) {
        Alert.alert('Error', 'Phone calls not available');
        return { success: false, error: 'Calls not available' };
      }

      await Linking.openURL(callUrl);

      // Save to history
      await saveToHistory({
        type: 'call',
        to: phoneNumber,
        supplierId,
        supplierName,
        dealId,
      });

      // Log activity
      if (dealId) {
        await logActivity(dealId, 'call', `Call made to ${supplierName || phoneNumber}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error making call:', error);
      Alert.alert('Error', 'Could not initiate call');
      return { success: false, error };
    } finally {
      setSending(false);
    }
  };

  // Bulk send emails
  const sendBulkEmail = async (recipients, { subject, body }) => {
    setSending(true);
    const results = [];

    for (const recipient of recipients) {
      // Replace recipient-specific variables
      let personalizedSubject = subject.replace(/{{supplierName}}/g, recipient.name || '');
      let personalizedBody = body.replace(/{{supplierName}}/g, recipient.name || '')
        .replace(/{{contactPerson}}/g, recipient.contactPerson || '');

      const result = await sendEmail({
        to: recipient.email,
        subject: personalizedSubject,
        body: personalizedBody,
        supplierId: recipient.id,
        supplierName: recipient.name,
      });

      results.push({ recipient, ...result });

      // Small delay between emails
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setSending(false);
    return results;
  };

  // Clear history
  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
      setHistory([]);
      return { success: true };
    } catch (error) {
      console.error('Error clearing history:', error);
      return { success: false, error };
    }
  };

  // Get history by type
  const getHistoryByType = (type) => {
    return history.filter(h => h.type === type);
  };

  // Get history for a supplier
  const getHistoryForSupplier = (supplierId) => {
    return history.filter(h => h.supplierId === supplierId);
  };

  return {
    sending,
    history,
    historyLoading,
    loadHistory,
    sendEmail,
    sendSMS,
    sendWhatsApp,
    makeCall,
    sendBulkEmail,
    clearHistory,
    getHistoryByType,
    getHistoryForSupplier,
    logActivity,
  };
}
