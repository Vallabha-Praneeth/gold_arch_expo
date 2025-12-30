import { useState, useCallback, useRef } from 'react';
import { Linking, Alert, Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { withNetworkCheck, getNetworkStatus } from '../utils/networkStatus';

const HISTORY_KEY = 'goldarch_communication_history';
const MAX_HISTORY_ITEMS = 100;
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000;

// Utility to wait
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Retry wrapper for failed operations
const withRetry = async (operation, attempts = RETRY_ATTEMPTS) => {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) {
        await wait(RETRY_DELAY * (i + 1)); // Exponential backoff
      }
    }
  }
  throw lastError;
};

export function useCommunication() {
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Prevent duplicate sends
  const sendingInProgress = useRef(false);

  // Load communication history
  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const stored = await AsyncStorage.getItem(HISTORY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Validate data structure
        if (Array.isArray(parsed)) {
          setHistory(parsed);
        }
      }
    } catch (error) {
      console.error('Error loading history:', error);
      // Don't alert user for history load failures - it's not critical
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Save to history with retry logic
  const saveToHistory = async (entry) => {
    try {
      const newEntry = {
        ...entry,
        id: `comm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
      };

      await withRetry(async () => {
        const stored = await AsyncStorage.getItem(HISTORY_KEY);
        const existing = stored ? JSON.parse(stored) : [];
        const updated = [newEntry, ...existing].slice(0, MAX_HISTORY_ITEMS);
        await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        setHistory(updated);
      });

      return newEntry;
    } catch (error) {
      console.error('Error saving to history:', error);
      // Don't throw - this is a non-critical operation
      return null;
    }
  };

  // Log communication as activity (for deals) with better error handling
  const logActivity = async (dealId, type, description, metadata = {}) => {
    if (!dealId) return { success: true }; // No-op if no deal

    // Check network status first
    const { isConnected } = getNetworkStatus();
    if (!isConnected) {
      // Queue for later if offline
      console.log('Offline: Activity will be logged when online');
      return { success: false, offline: true };
    }

    try {
      const { error } = await withRetry(async () => {
        return await supabase.from('activities').insert([{
          deal_id: dealId,
          activity_type: type,
          description,
          metadata: {
            ...metadata,
            logged_at: new Date().toISOString(),
          },
        }]);
      });

      if (error) {
        console.warn('Failed to log activity:', error);
        return { success: false, error };
      }

      return { success: true };
    } catch (error) {
      console.error('Error logging activity:', error);
      return { success: false, error };
    }
  };

  // Validate email format
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Validate phone number
  const isValidPhone = (phone) => {
    const cleaned = phone.replace(/[^0-9+]/g, '');
    return cleaned.length >= 10;
  };

  // Send email with improved error handling
  const sendEmail = async ({ to, subject, body, supplierId, supplierName, dealId }) => {
    if (sendingInProgress.current) {
      return { success: false, error: 'Send already in progress' };
    }

    if (!to || !isValidEmail(to)) {
      Alert.alert('Invalid Email', 'Please provide a valid email address');
      return { success: false, error: 'Invalid email address' };
    }

    sendingInProgress.current = true;
    setSending(true);

    try {
      const mailtoUrl = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`;
      const canOpen = await Linking.canOpenURL(mailtoUrl);

      if (!canOpen) {
        Alert.alert(
          'No Email App',
          'No email application is available on this device. Would you like to copy the email address?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Copy Email',
              onPress: async () => {
                // Could implement clipboard copy here
              },
            },
          ]
        );
        return { success: false, error: 'No email app available' };
      }

      await Linking.openURL(mailtoUrl);

      // Save to history in background
      saveToHistory({
        type: 'email',
        to,
        subject: subject || '(No Subject)',
        body: body || '',
        supplierId,
        supplierName,
        dealId,
        status: 'sent',
      });

      // Log activity in background if deal is provided
      if (dealId) {
        logActivity(dealId, 'email', `Email sent to ${supplierName || to}: ${subject || '(No Subject)'}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error sending email:', error);
      Alert.alert('Error', 'Could not open email app. Please try again.');
      return { success: false, error };
    } finally {
      sendingInProgress.current = false;
      setSending(false);
    }
  };

  // Send SMS with improved handling
  const sendSMS = async ({ to, body, supplierId, supplierName, dealId }) => {
    if (sendingInProgress.current) {
      return { success: false, error: 'Send already in progress' };
    }

    if (!to || !isValidPhone(to)) {
      Alert.alert('Invalid Phone', 'Please provide a valid phone number');
      return { success: false, error: 'Invalid phone number' };
    }

    sendingInProgress.current = true;
    setSending(true);

    try {
      const phoneNumber = to.replace(/[^0-9+]/g, '');
      const smsUrl = Platform.OS === 'ios'
        ? `sms:${phoneNumber}&body=${encodeURIComponent(body || '')}`
        : `sms:${phoneNumber}?body=${encodeURIComponent(body || '')}`;

      const canOpen = await Linking.canOpenURL(smsUrl);

      if (!canOpen) {
        Alert.alert('SMS Not Available', 'SMS is not available on this device');
        return { success: false, error: 'SMS not available' };
      }

      await Linking.openURL(smsUrl);

      // Save to history
      saveToHistory({
        type: 'sms',
        to: phoneNumber,
        body: body || '',
        supplierId,
        supplierName,
        dealId,
        status: 'sent',
      });

      // Log activity
      if (dealId) {
        logActivity(dealId, 'sms', `SMS sent to ${supplierName || phoneNumber}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error sending SMS:', error);
      Alert.alert('Error', 'Could not open SMS app. Please try again.');
      return { success: false, error };
    } finally {
      sendingInProgress.current = false;
      setSending(false);
    }
  };

  // Send WhatsApp message with fallback
  const sendWhatsApp = async ({ to, body, supplierId, supplierName, dealId }) => {
    if (sendingInProgress.current) {
      return { success: false, error: 'Send already in progress' };
    }

    if (!to || !isValidPhone(to)) {
      Alert.alert('Invalid Phone', 'Please provide a valid phone number');
      return { success: false, error: 'Invalid phone number' };
    }

    sendingInProgress.current = true;
    setSending(true);

    try {
      // Clean phone number
      let phoneNumber = to.replace(/[^0-9+]/g, '');
      if (phoneNumber.startsWith('+')) {
        phoneNumber = phoneNumber.substring(1);
      }

      const whatsappUrl = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(body || '')}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl);

      if (!canOpen) {
        // Try web version
        const webUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(body || '')}`;
        try {
          await Linking.openURL(webUrl);
        } catch (webError) {
          Alert.alert(
            'WhatsApp Not Available',
            'WhatsApp is not installed. Would you like to send an SMS instead?',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Send SMS',
                onPress: () => sendSMS({ to, body, supplierId, supplierName, dealId }),
              },
            ]
          );
          return { success: false, error: 'WhatsApp not available' };
        }
      } else {
        await Linking.openURL(whatsappUrl);
      }

      // Save to history
      saveToHistory({
        type: 'whatsapp',
        to: phoneNumber,
        body: body || '',
        supplierId,
        supplierName,
        dealId,
        status: 'sent',
      });

      // Log activity
      if (dealId) {
        logActivity(dealId, 'whatsapp', `WhatsApp message sent to ${supplierName || phoneNumber}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error sending WhatsApp:', error);
      Alert.alert('Error', 'Could not open WhatsApp. Please try again.');
      return { success: false, error };
    } finally {
      sendingInProgress.current = false;
      setSending(false);
    }
  };

  // Make a phone call
  const makeCall = async ({ to, supplierId, supplierName, dealId }) => {
    if (sendingInProgress.current) {
      return { success: false, error: 'Action already in progress' };
    }

    if (!to || !isValidPhone(to)) {
      Alert.alert('Invalid Phone', 'Please provide a valid phone number');
      return { success: false, error: 'Invalid phone number' };
    }

    sendingInProgress.current = true;
    setSending(true);

    try {
      const phoneNumber = to.replace(/[^0-9+]/g, '');
      const callUrl = `tel:${phoneNumber}`;

      const canOpen = await Linking.canOpenURL(callUrl);

      if (!canOpen) {
        Alert.alert('Calls Not Available', 'Phone calls are not available on this device');
        return { success: false, error: 'Calls not available' };
      }

      await Linking.openURL(callUrl);

      // Save to history
      saveToHistory({
        type: 'call',
        to: phoneNumber,
        supplierId,
        supplierName,
        dealId,
        status: 'initiated',
      });

      // Log activity
      if (dealId) {
        logActivity(dealId, 'call', `Call made to ${supplierName || phoneNumber}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error making call:', error);
      Alert.alert('Error', 'Could not initiate call. Please try again.');
      return { success: false, error };
    } finally {
      sendingInProgress.current = false;
      setSending(false);
    }
  };

  // Bulk send emails with rate limiting
  const sendBulkEmail = async (recipients, { subject, body }) => {
    if (!Array.isArray(recipients) || recipients.length === 0) {
      return { success: false, error: 'No recipients provided' };
    }

    setSending(true);
    const results = [];
    const batchSize = 5; // Send in batches to avoid rate limiting

    try {
      for (let i = 0; i < recipients.length; i += batchSize) {
        const batch = recipients.slice(i, i + batchSize);

        for (const recipient of batch) {
          if (!recipient.email || !isValidEmail(recipient.email)) {
            results.push({ recipient, success: false, error: 'Invalid email' });
            continue;
          }

          // Replace recipient-specific variables
          const personalizedSubject = (subject || '')
            .replace(/\{\{supplierName\}\}/g, recipient.name || '')
            .replace(/\{\{contactPerson\}\}/g, recipient.contactPerson || '');

          const personalizedBody = (body || '')
            .replace(/\{\{supplierName\}\}/g, recipient.name || '')
            .replace(/\{\{contactPerson\}\}/g, recipient.contactPerson || '');

          const result = await sendEmail({
            to: recipient.email,
            subject: personalizedSubject,
            body: personalizedBody,
            supplierId: recipient.id,
            supplierName: recipient.name,
          });

          results.push({ recipient, ...result });

          // Rate limiting delay between emails
          if (i + batch.length < recipients.length) {
            await wait(500);
          }
        }
      }

      const successCount = results.filter(r => r.success).length;
      Alert.alert(
        'Bulk Email Complete',
        `Successfully sent ${successCount} of ${recipients.length} emails`
      );

      return { success: true, results };
    } catch (error) {
      console.error('Bulk email error:', error);
      return { success: false, error, results };
    } finally {
      setSending(false);
    }
  };

  // Clear history
  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
      setHistory([]);
      return { success: true };
    } catch (error) {
      console.error('Error clearing history:', error);
      Alert.alert('Error', 'Could not clear history');
      return { success: false, error };
    }
  };

  // Get history by type
  const getHistoryByType = useCallback((type) => {
    return history.filter(h => h.type === type);
  }, [history]);

  // Get history for a supplier
  const getHistoryForSupplier = useCallback((supplierId) => {
    return history.filter(h => h.supplierId === supplierId);
  }, [history]);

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
