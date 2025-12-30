import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNotifications, NOTIFICATION_TYPES } from './useNotifications';

const REMINDERS_KEY = 'goldarch_reminders';

// Reminder types
export const REMINDER_TYPES = {
  TASK_DUE: 'task_due',
  DEAL_FOLLOW_UP: 'deal_follow_up',
  QUOTE_DEADLINE: 'quote_deadline',
  PROJECT_MILESTONE: 'project_milestone',
  CUSTOM: 'custom',
};

// Calculate time until date
const getTimeUntil = (date) => {
  const now = new Date();
  const target = new Date(date);
  return target.getTime() - now.getTime();
};

// Format relative time
export const formatRelativeTime = (date) => {
  const ms = getTimeUntil(date);

  if (ms < 0) {
    const absMs = Math.abs(ms);
    const hours = Math.floor(absMs / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} overdue`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} overdue`;
    return 'Overdue';
  }

  const hours = Math.floor(ms / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) return `in ${days} day${days > 1 ? 's' : ''}`;
  if (hours > 0) return `in ${hours} hour${hours > 1 ? 's' : ''}`;

  const minutes = Math.floor(ms / (1000 * 60));
  if (minutes > 0) return `in ${minutes} minute${minutes > 1 ? 's' : ''}`;

  return 'Now';
};

export function useReminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { scheduleNotification, cancelNotification, sendLocalNotification } = useNotifications();

  // Load reminders from storage
  const loadReminders = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(REMINDERS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Filter out past reminders that have been triggered
        const current = parsed.filter(r => {
          if (r.triggered) return false;
          const reminderTime = new Date(r.reminderAt).getTime();
          return reminderTime > Date.now();
        });
        setReminders(current);
      }
    } catch (error) {
      console.error('Error loading reminders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  // Save reminders to storage
  const saveReminders = async (newReminders) => {
    try {
      await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(newReminders));
      setReminders(newReminders);
    } catch (error) {
      console.error('Error saving reminders:', error);
    }
  };

  // Create a new reminder
  const createReminder = async ({
    type,
    title,
    message,
    reminderAt,
    entityId,
    entityType,
    metadata = {},
  }) => {
    try {
      const reminderDate = new Date(reminderAt);
      const now = new Date();

      // Don't create reminders for past times
      if (reminderDate <= now) {
        console.log('Cannot create reminder for past time');
        return null;
      }

      // Schedule the notification
      const notificationId = await scheduleNotification({
        title,
        body: message,
        data: { type, entityId, entityType, ...metadata },
        type: mapReminderTypeToNotificationType(type),
        triggerAt: reminderDate,
      });

      if (!notificationId) return null;

      // Create reminder record
      const reminder = {
        id: `reminder_${Date.now()}`,
        notificationId,
        type,
        title,
        message,
        reminderAt: reminderDate.toISOString(),
        entityId,
        entityType,
        metadata,
        createdAt: new Date().toISOString(),
        triggered: false,
      };

      const updated = [...reminders, reminder];
      await saveReminders(updated);

      return reminder;
    } catch (error) {
      console.error('Error creating reminder:', error);
      return null;
    }
  };

  // Cancel a reminder
  const cancelReminder = async (id) => {
    try {
      const reminder = reminders.find(r => r.id === id);
      if (reminder?.notificationId) {
        await cancelNotification(reminder.notificationId);
      }

      const updated = reminders.filter(r => r.id !== id);
      await saveReminders(updated);
      return true;
    } catch (error) {
      console.error('Error canceling reminder:', error);
      return false;
    }
  };

  // Update a reminder
  const updateReminder = async (id, updates) => {
    try {
      const reminder = reminders.find(r => r.id === id);
      if (!reminder) return false;

      // If time changed, reschedule notification
      if (updates.reminderAt) {
        await cancelNotification(reminder.notificationId);

        const newNotificationId = await scheduleNotification({
          title: updates.title || reminder.title,
          body: updates.message || reminder.message,
          data: {
            type: updates.type || reminder.type,
            entityId: reminder.entityId,
            entityType: reminder.entityType,
            ...reminder.metadata,
          },
          type: mapReminderTypeToNotificationType(updates.type || reminder.type),
          triggerAt: new Date(updates.reminderAt),
        });

        updates.notificationId = newNotificationId;
      }

      const updated = reminders.map(r =>
        r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
      );
      await saveReminders(updated);
      return true;
    } catch (error) {
      console.error('Error updating reminder:', error);
      return false;
    }
  };

  // Create task due reminder
  const createTaskReminder = async (task, reminderMinutesBefore = 60) => {
    if (!task.due_date) return null;

    const dueDate = new Date(task.due_date);
    const reminderAt = new Date(dueDate.getTime() - reminderMinutesBefore * 60 * 1000);

    return createReminder({
      type: REMINDER_TYPES.TASK_DUE,
      title: 'Task Due Soon',
      message: `"${task.title}" is due ${formatRelativeTime(dueDate)}`,
      reminderAt,
      entityId: task.id,
      entityType: 'task',
      metadata: { taskTitle: task.title, dueDate: task.due_date },
    });
  };

  // Create deal follow-up reminder
  const createDealFollowUpReminder = async (deal, reminderAt) => {
    return createReminder({
      type: REMINDER_TYPES.DEAL_FOLLOW_UP,
      title: 'Deal Follow-up',
      message: `Time to follow up on "${deal.title}"`,
      reminderAt,
      entityId: deal.id,
      entityType: 'deal',
      metadata: { dealTitle: deal.title, stage: deal.stage },
    });
  };

  // Create quote deadline reminder
  const createQuoteDeadlineReminder = async (quote, reminderDaysBefore = 1) => {
    if (!quote.valid_until) return null;

    const validUntil = new Date(quote.valid_until);
    const reminderAt = new Date(validUntil.getTime() - reminderDaysBefore * 24 * 60 * 60 * 1000);

    return createReminder({
      type: REMINDER_TYPES.QUOTE_DEADLINE,
      title: 'Quote Expiring Soon',
      message: `Quote "${quote.quote_number}" expires ${formatRelativeTime(validUntil)}`,
      reminderAt,
      entityId: quote.id,
      entityType: 'quote',
      metadata: { quoteNumber: quote.quote_number, validUntil: quote.valid_until },
    });
  };

  // Create custom reminder
  const createCustomReminder = async (title, message, reminderAt) => {
    return createReminder({
      type: REMINDER_TYPES.CUSTOM,
      title,
      message,
      reminderAt,
      entityId: null,
      entityType: null,
    });
  };

  // Check for stale deals (no activity in X days)
  const checkStalDeals = async (deals, staleDays = 7) => {
    const staleDeals = deals.filter(deal => {
      if (deal.stage === 'confirmed' || deal.stage === 'lost') return false;

      const lastActivity = deal.updated_at || deal.created_at;
      const daysSinceActivity = (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24);

      return daysSinceActivity >= staleDays;
    });

    for (const deal of staleDeals) {
      // Check if we already have a reminder for this deal
      const existingReminder = reminders.find(
        r => r.entityId === deal.id && r.type === REMINDER_TYPES.DEAL_FOLLOW_UP
      );

      if (!existingReminder) {
        // Send immediate notification
        await sendLocalNotification({
          title: 'Deal Needs Attention',
          body: `"${deal.title}" has had no activity for ${staleDays}+ days`,
          data: { dealId: deal.id, dealTitle: deal.title },
          type: NOTIFICATION_TYPES.FOLLOW_UP,
        });
      }
    }

    return staleDeals;
  };

  // Get reminders for an entity
  const getRemindersForEntity = (entityId, entityType) => {
    return reminders.filter(r => r.entityId === entityId && r.entityType === entityType);
  };

  // Get upcoming reminders
  const upcomingReminders = reminders
    .filter(r => new Date(r.reminderAt) > new Date())
    .sort((a, b) => new Date(a.reminderAt) - new Date(b.reminderAt));

  // Get reminders due today
  const todayReminders = reminders.filter(r => {
    const today = new Date().toDateString();
    const reminderDate = new Date(r.reminderAt).toDateString();
    return today === reminderDate;
  });

  return {
    reminders,
    loading,
    createReminder,
    cancelReminder,
    updateReminder,
    createTaskReminder,
    createDealFollowUpReminder,
    createQuoteDeadlineReminder,
    createCustomReminder,
    checkStalDeals,
    getRemindersForEntity,
    upcomingReminders,
    todayReminders,
    refresh: loadReminders,
  };
}

// Helper function to map reminder types to notification types
function mapReminderTypeToNotificationType(reminderType) {
  const mapping = {
    [REMINDER_TYPES.TASK_DUE]: NOTIFICATION_TYPES.TASK_DUE,
    [REMINDER_TYPES.DEAL_FOLLOW_UP]: NOTIFICATION_TYPES.FOLLOW_UP,
    [REMINDER_TYPES.QUOTE_DEADLINE]: NOTIFICATION_TYPES.QUOTE_EXPIRING,
    [REMINDER_TYPES.PROJECT_MILESTONE]: NOTIFICATION_TYPES.PROJECT_UPDATE,
    [REMINDER_TYPES.CUSTOM]: NOTIFICATION_TYPES.REMINDER,
  };
  return mapping[reminderType] || NOTIFICATION_TYPES.REMINDER;
}
