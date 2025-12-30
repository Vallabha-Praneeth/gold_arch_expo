import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import Constants from 'expo-constants';

// Get API base URL - use your Vercel deployment URL in production
const getApiBaseUrl = () => {
  if (__DEV__) {
    // For development, you'll need to use your local IP or tunnel
    // Or use your Vercel deployment URL
    return process.env.EXPO_PUBLIC_API_URL || 'https://goldarch-fixed.vercel.app';
  }
  return process.env.EXPO_PUBLIC_API_URL || 'https://goldarch-fixed.vercel.app';
};

export function useEmail() {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const apiBaseUrl = getApiBaseUrl();

  // Send a quote email
  const sendQuoteEmail = async ({ to, supplierName, quoteDetails, quoteNumber, total }) => {
    setSending(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/send-quote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to,
          supplierName,
          quoteDetails,
          quoteNumber,
          total,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send email');
      }

      Alert.alert('Success', `Quote email sent to ${to}`);
      return { success: true, data };
    } catch (err) {
      console.error('Send quote email error:', err);
      setError(err.message);
      Alert.alert('Email Failed', err.message);
      return { success: false, error: err.message };
    } finally {
      setSending(false);
    }
  };

  // Send a notification email
  const sendNotificationEmail = async ({ to, subject, message, type }) => {
    setSending(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/send-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to,
          subject,
          message,
          type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send notification');
      }

      return { success: true, data };
    } catch (err) {
      console.error('Send notification error:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setSending(false);
    }
  };

  // Send a team invite email
  const sendInviteEmail = async ({ to, inviterName, role, inviteLink }) => {
    setSending(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/send-invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to,
          inviterName,
          role,
          inviteLink,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send invite');
      }

      Alert.alert('Invite Sent', `Invitation email sent to ${to}`);
      return { success: true, data };
    } catch (err) {
      console.error('Send invite error:', err);
      setError(err.message);
      Alert.alert('Invite Failed', err.message);
      return { success: false, error: err.message };
    } finally {
      setSending(false);
    }
  };

  return {
    sending,
    error,
    sendQuoteEmail,
    sendNotificationEmail,
    sendInviteEmail,
  };
}
