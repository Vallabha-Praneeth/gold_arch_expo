import { useState, useEffect, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATIONS_KEY = 'goldarch_notifications';
const SETTINGS_KEY = 'goldarch_notification_settings';
const MAX_NOTIFICATIONS = 100;

// Notification types
export const NOTIFICATION_TYPES = {
  DEAL_STAGE_CHANGE: 'deal_stage_change',
  DEAL_WON: 'deal_won',
  DEAL_LOST: 'deal_lost',
  TASK_DUE: 'task_due',
  TASK_OVERDUE: 'task_overdue',
  QUOTE_RECEIVED: 'quote_received',
  QUOTE_EXPIRING: 'quote_expiring',
  PROJECT_UPDATE: 'project_update',
  FOLLOW_UP: 'follow_up',
  REMINDER: 'reminder',
  GENERAL: 'general',
};

// Default notification settings
const DEFAULT_SETTINGS = {
  enabled: true,
  sound: true,
  vibrate: true,
  categories: {
    [NOTIFICATION_TYPES.DEAL_STAGE_CHANGE]: true,
    [NOTIFICATION_TYPES.DEAL_WON]: true,
    [NOTIFICATION_TYPES.DEAL_LOST]: true,
    [NOTIFICATION_TYPES.TASK_DUE]: true,
    [NOTIFICATION_TYPES.TASK_OVERDUE]: true,
    [NOTIFICATION_TYPES.QUOTE_RECEIVED]: true,
    [NOTIFICATION_TYPES.QUOTE_EXPIRING]: true,
    [NOTIFICATION_TYPES.PROJECT_UPDATE]: true,
    [NOTIFICATION_TYPES.FOLLOW_UP]: true,
    [NOTIFICATION_TYPES.REMINDER]: true,
  },
  quietHours: {
    enabled: false,
    start: '22:00',
    end: '07:00',
  },
};

// Configure notification handler - wrapped in try-catch
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch (error) {
  console.warn('[useNotifications] Could not set notification handler:', error.message);
}

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [expoPushToken, setExpoPushToken] = useState('');
  const [permission, setPermission] = useState(null);

  const notificationListener = useRef(null);
  const responseListener = useRef(null);

  // Load notifications and settings from storage
  const loadData = useCallback(async () => {
    try {
      const [notifData, settingsData] = await Promise.all([
        AsyncStorage.getItem(NOTIFICATIONS_KEY),
        AsyncStorage.getItem(SETTINGS_KEY),
      ]);

      if (notifData) {
        setNotifications(JSON.parse(notifData));
      }

      if (settingsData) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(settingsData) });
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save notifications to storage
  const saveNotifications = async (newNotifications) => {
    try {
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(newNotifications));
      setNotifications(newNotifications);
    } catch (error) {
      console.error('Error saving notifications:', error);
    }
  };

  // Save settings to storage
  const saveSettings = async (newSettings) => {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  // Register for push notifications
  const registerForPushNotifications = async () => {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#007AFF',
        });
      }

      if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }

        setPermission(finalStatus);

        if (finalStatus !== 'granted') {
          console.log('Push notification permission not granted');
          return null;
        }

        // Try to get push token - may fail in Expo Go
        try {
          const tokenData = await Notifications.getExpoPushTokenAsync({
            projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
          });
          setExpoPushToken(tokenData.data);
          return tokenData.data;
        } catch (tokenError) {
          console.log('Could not get push token (expected in Expo Go):', tokenError.message);
          return null;
        }
      }
    } catch (error) {
      console.log('Error registering for push notifications:', error.message);
    }
    return null;
  };

  // Initialize notifications
  useEffect(() => {
    loadData();
    registerForPushNotifications();

    // Set up notification listeners
    try {
      // Handle notification received while app is in foreground
      notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
        const newNotif = {
          id: notification.request.identifier,
          title: notification.request.content.title,
          body: notification.request.content.body,
          data: notification.request.content.data,
          type: notification.request.content.data?.type || NOTIFICATION_TYPES.GENERAL,
          read: false,
          createdAt: new Date().toISOString(),
        };

        setNotifications(prev => {
          const updated = [newNotif, ...prev].slice(0, MAX_NOTIFICATIONS);
          AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
          return updated;
        });
      });

      // Handle notification response (when user taps on notification)
      responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
        const data = response.notification.request.content.data;
        console.log('Notification tapped:', data);
      });
    } catch (error) {
      console.warn('[useNotifications] Could not set up listeners:', error.message);
    }

    // Cleanup function - use .remove() method on subscription objects
    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [loadData]);

  // Check if currently in quiet hours
  const isQuietHours = () => {
    if (!settings.quietHours.enabled) return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const [startHour, startMin] = settings.quietHours.start.split(':').map(Number);
    const [endHour, endMin] = settings.quietHours.end.split(':').map(Number);

    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;

    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime < endTime;
    } else {
      return currentTime >= startTime || currentTime < endTime;
    }
  };

  // Send local notification
  const sendLocalNotification = async ({ title, body, data = {}, type = NOTIFICATION_TYPES.GENERAL }) => {
    // Check if notifications are enabled for this type
    if (!settings.enabled || !settings.categories[type]) {
      return null;
    }

    // Check quiet hours
    if (isQuietHours()) {
      // Store notification for later but don't show
      const newNotif = {
        id: `local_${Date.now()}`,
        title,
        body,
        data: { ...data, type },
        type,
        read: false,
        createdAt: new Date().toISOString(),
        silenced: true,
      };

      const updated = [newNotif, ...notifications].slice(0, MAX_NOTIFICATIONS);
      await saveNotifications(updated);
      return null;
    }

    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: { ...data, type },
          sound: settings.sound,
        },
        trigger: null, // Immediate
      });

      // Add to local storage
      const newNotif = {
        id: identifier,
        title,
        body,
        data: { ...data, type },
        type,
        read: false,
        createdAt: new Date().toISOString(),
      };

      const updated = [newNotif, ...notifications].slice(0, MAX_NOTIFICATIONS);
      await saveNotifications(updated);

      return identifier;
    } catch (error) {
      console.error('Error sending notification:', error);
      return null;
    }
  };

  // Schedule a future notification
  const scheduleNotification = async ({ title, body, data = {}, type = NOTIFICATION_TYPES.REMINDER, triggerAt }) => {
    if (!settings.enabled || !settings.categories[type]) {
      return null;
    }

    try {
      const trigger = triggerAt instanceof Date
        ? { date: triggerAt }
        : { seconds: triggerAt };

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: { ...data, type },
          sound: settings.sound,
        },
        trigger,
      });

      return identifier;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  };

  // Cancel a scheduled notification
  const cancelNotification = async (identifier) => {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      return true;
    } catch (error) {
      console.error('Error canceling notification:', error);
      return false;
    }
  };

  // Cancel all scheduled notifications
  const cancelAllNotifications = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return true;
    } catch (error) {
      console.error('Error canceling all notifications:', error);
      return false;
    }
  };

  // Mark notification as read
  const markAsRead = async (id) => {
    const updated = notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    );
    await saveNotifications(updated);
  };

  // Mark all as read
  const markAllAsRead = async () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    await saveNotifications(updated);
  };

  // Delete notification
  const deleteNotification = async (id) => {
    const updated = notifications.filter(n => n.id !== id);
    await saveNotifications(updated);
  };

  // Clear all notifications
  const clearAll = async () => {
    await saveNotifications([]);
    try {
      await Notifications.setBadgeCountAsync(0);
    } catch (error) {
      console.warn('Could not reset badge count:', error.message);
    }
  };

  // Update settings
  const updateSettings = async (updates) => {
    const newSettings = { ...settings, ...updates };
    await saveSettings(newSettings);
  };

  // Update category setting
  const updateCategorySetting = async (category, enabled) => {
    const newSettings = {
      ...settings,
      categories: {
        ...settings.categories,
        [category]: enabled,
      },
    };
    await saveSettings(newSettings);
  };

  // Get unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  // Get notifications by type
  const getByType = (type) => notifications.filter(n => n.type === type);

  // Get today's notifications
  const todayNotifications = notifications.filter(n => {
    const today = new Date().toDateString();
    const notifDate = new Date(n.createdAt).toDateString();
    return today === notifDate;
  });

  return {
    notifications,
    settings,
    loading,
    expoPushToken,
    permission,
    unreadCount,
    todayNotifications,
    sendLocalNotification,
    scheduleNotification,
    cancelNotification,
    cancelAllNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    updateSettings,
    updateCategorySetting,
    getByType,
    refresh: loadData,
  };
}
