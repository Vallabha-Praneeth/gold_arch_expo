import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Switch,
  ScrollView,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNotifications, NOTIFICATION_TYPES } from '../hooks/useNotifications';
import { useReminders, formatRelativeTime } from '../hooks/useReminders';
import {
  NotificationItem,
  EmptyNotifications,
  NotificationSectionHeader,
} from '../components/NotificationBadge';

const NOTIFICATION_TYPE_LABELS = {
  [NOTIFICATION_TYPES.DEAL_STAGE_CHANGE]: 'Deal Updates',
  [NOTIFICATION_TYPES.DEAL_WON]: 'Won Deals',
  [NOTIFICATION_TYPES.DEAL_LOST]: 'Lost Deals',
  [NOTIFICATION_TYPES.TASK_DUE]: 'Task Due',
  [NOTIFICATION_TYPES.TASK_OVERDUE]: 'Task Overdue',
  [NOTIFICATION_TYPES.QUOTE_RECEIVED]: 'New Quotes',
  [NOTIFICATION_TYPES.QUOTE_EXPIRING]: 'Quote Expiring',
  [NOTIFICATION_TYPES.PROJECT_UPDATE]: 'Project Updates',
  [NOTIFICATION_TYPES.FOLLOW_UP]: 'Follow-ups',
  [NOTIFICATION_TYPES.REMINDER]: 'Reminders',
};

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    notifications,
    settings,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    updateSettings,
    updateCategorySetting,
    refresh,
  } = useNotifications();

  const {
    upcomingReminders,
    todayReminders,
    createCustomReminder,
    cancelReminder,
  } = useReminders();

  const [activeTab, setActiveTab] = useState('notifications'); // 'notifications', 'reminders', 'settings'
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderForm, setReminderForm] = useState({
    title: '',
    message: '',
    date: new Date(),
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Group notifications by date
  const groupedNotifications = useMemo(() => {
    const groups = {
      today: [],
      yesterday: [],
      older: [],
    };

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    notifications.forEach(notif => {
      const notifDate = new Date(notif.createdAt).toDateString();
      if (notifDate === today) {
        groups.today.push(notif);
      } else if (notifDate === yesterday) {
        groups.yesterday.push(notif);
      } else {
        groups.older.push(notif);
      }
    });

    return groups;
  }, [notifications]);

  const handleNotificationPress = (notification) => {
    markAsRead(notification.id);

    // Navigate based on type
    const data = notification.data || {};
    if (data.dealId) {
      router.push(`/deal/${data.dealId}`);
    } else if (data.taskId) {
      router.push('/tasks');
    } else if (data.quoteId) {
      router.push(`/quote/${data.quoteId}`);
    } else if (data.projectId) {
      router.push(`/project/${data.projectId}`);
    }
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearAll },
      ]
    );
  };

  const handleCreateReminder = async () => {
    if (!reminderForm.title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    const result = await createCustomReminder(
      reminderForm.title,
      reminderForm.message || reminderForm.title,
      reminderForm.date
    );

    if (result) {
      Alert.alert('Success', 'Reminder created');
      setShowReminderModal(false);
      setReminderForm({ title: '', message: '', date: new Date() });
    } else {
      Alert.alert('Error', 'Could not create reminder');
    }
  };

  const renderNotificationsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>
          {unreadCount > 0 ? `${unreadCount} Unread` : 'All Notifications'}
        </Text>
        <View style={styles.tabActions}>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllAsRead} style={styles.tabAction}>
              <Text style={styles.tabActionText}>Mark all read</Text>
            </TouchableOpacity>
          )}
          {notifications.length > 0 && (
            <TouchableOpacity onPress={handleClearAll} style={styles.tabAction}>
              <Ionicons name="trash-outline" size={18} color="#FF3B30" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={[
          { type: 'section', key: 'today', title: 'Today', data: groupedNotifications.today },
          { type: 'section', key: 'yesterday', title: 'Yesterday', data: groupedNotifications.yesterday },
          { type: 'section', key: 'older', title: 'Older', data: groupedNotifications.older },
        ].filter(section => section.data.length > 0)}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <View>
            <NotificationSectionHeader title={item.title} count={item.data.length} />
            {item.data.map(notif => (
              <NotificationItem
                key={notif.id}
                notification={notif}
                onPress={handleNotificationPress}
                onDismiss={deleteNotification}
              />
            ))}
          </View>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#007AFF" />
        }
        ListEmptyComponent={<EmptyNotifications />}
      />
    </View>
  );

  const renderRemindersTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Upcoming Reminders</Text>
        <TouchableOpacity
          onPress={() => setShowReminderModal(true)}
          style={styles.addReminderButton}
        >
          <Ionicons name="add" size={20} color="#007AFF" />
          <Text style={styles.addReminderText}>New</Text>
        </TouchableOpacity>
      </View>

      {todayReminders.length > 0 && (
        <View style={styles.todaySection}>
          <View style={styles.todayHeader}>
            <Ionicons name="today" size={18} color="#FF9500" />
            <Text style={styles.todayTitle}>Today</Text>
          </View>
          {todayReminders.map(reminder => (
            <TouchableOpacity
              key={reminder.id}
              style={styles.reminderCard}
              onLongPress={() => {
                Alert.alert(
                  'Cancel Reminder',
                  `Cancel reminder "${reminder.title}"?`,
                  [
                    { text: 'Keep', style: 'cancel' },
                    { text: 'Cancel', style: 'destructive', onPress: () => cancelReminder(reminder.id) },
                  ]
                );
              }}
            >
              <View style={styles.reminderIcon}>
                <Ionicons name="alarm" size={20} color="#FF9500" />
              </View>
              <View style={styles.reminderContent}>
                <Text style={styles.reminderTitle}>{reminder.title}</Text>
                <Text style={styles.reminderTime}>
                  {formatRelativeTime(reminder.reminderAt)}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={upcomingReminders.filter(r => !todayReminders.includes(r))}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.reminderCard}
            onLongPress={() => {
              Alert.alert(
                'Cancel Reminder',
                `Cancel reminder "${item.title}"?`,
                [
                  { text: 'Keep', style: 'cancel' },
                  { text: 'Cancel', style: 'destructive', onPress: () => cancelReminder(item.id) },
                ]
              );
            }}
          >
            <View style={[styles.reminderIcon, { backgroundColor: '#007AFF20' }]}>
              <Ionicons name="notifications-outline" size={20} color="#007AFF" />
            </View>
            <View style={styles.reminderContent}>
              <Text style={styles.reminderTitle}>{item.title}</Text>
              <Text style={styles.reminderMessage} numberOfLines={1}>{item.message}</Text>
              <Text style={styles.reminderTime}>{formatRelativeTime(item.reminderAt)}</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyReminders}>
            <Ionicons name="alarm-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No upcoming reminders</Text>
            <TouchableOpacity
              style={styles.createReminderButton}
              onPress={() => setShowReminderModal(true)}
            >
              <Text style={styles.createReminderText}>Create Reminder</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );

  const renderSettingsTab = () => (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.settingsContent}>
      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>General</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Enable Notifications</Text>
            <Text style={styles.settingDescription}>Receive push notifications</Text>
          </View>
          <Switch
            value={settings.enabled}
            onValueChange={(value) => updateSettings({ enabled: value })}
            trackColor={{ false: '#e9ecef', true: '#007AFF' }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Sound</Text>
            <Text style={styles.settingDescription}>Play sound for notifications</Text>
          </View>
          <Switch
            value={settings.sound}
            onValueChange={(value) => updateSettings({ sound: value })}
            trackColor={{ false: '#e9ecef', true: '#007AFF' }}
            disabled={!settings.enabled}
          />
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Notification Types</Text>

        {Object.entries(NOTIFICATION_TYPE_LABELS).map(([type, label]) => (
          <View key={type} style={styles.settingRow}>
            <Text style={styles.settingLabel}>{label}</Text>
            <Switch
              value={settings.categories[type]}
              onValueChange={(value) => updateCategorySetting(type, value)}
              trackColor={{ false: '#e9ecef', true: '#007AFF' }}
              disabled={!settings.enabled}
            />
          </View>
        ))}
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Quiet Hours</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Enable Quiet Hours</Text>
            <Text style={styles.settingDescription}>
              Silence notifications during set hours
            </Text>
          </View>
          <Switch
            value={settings.quietHours.enabled}
            onValueChange={(value) =>
              updateSettings({ quietHours: { ...settings.quietHours, enabled: value } })
            }
            trackColor={{ false: '#e9ecef', true: '#007AFF' }}
            disabled={!settings.enabled}
          />
        </View>

        {settings.quietHours.enabled && (
          <View style={styles.quietHoursRow}>
            <View style={styles.timeInput}>
              <Text style={styles.timeLabel}>From</Text>
              <Text style={styles.timeValue}>{settings.quietHours.start}</Text>
            </View>
            <View style={styles.timeInput}>
              <Text style={styles.timeLabel}>To</Text>
              <Text style={styles.timeValue}>{settings.quietHours.end}</Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Notifications</Text>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'notifications' && styles.tabActive]}
          onPress={() => setActiveTab('notifications')}
        >
          <Ionicons
            name="notifications"
            size={18}
            color={activeTab === 'notifications' ? '#007AFF' : '#666'}
          />
          <Text style={[styles.tabText, activeTab === 'notifications' && styles.tabTextActive]}>
            Inbox
          </Text>
          {unreadCount > 0 && (
            <View style={styles.tabBadge}>
              <Text style={styles.tabBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'reminders' && styles.tabActive]}
          onPress={() => setActiveTab('reminders')}
        >
          <Ionicons
            name="alarm"
            size={18}
            color={activeTab === 'reminders' ? '#007AFF' : '#666'}
          />
          <Text style={[styles.tabText, activeTab === 'reminders' && styles.tabTextActive]}>
            Reminders
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'settings' && styles.tabActive]}
          onPress={() => setActiveTab('settings')}
        >
          <Ionicons
            name="settings"
            size={18}
            color={activeTab === 'settings' ? '#007AFF' : '#666'}
          />
          <Text style={[styles.tabText, activeTab === 'settings' && styles.tabTextActive]}>
            Settings
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab content */}
      {activeTab === 'notifications' && renderNotificationsTab()}
      {activeTab === 'reminders' && renderRemindersTab()}
      {activeTab === 'settings' && renderSettingsTab()}

      {/* Create Reminder Modal */}
      <Modal
        visible={showReminderModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowReminderModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowReminderModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Reminder</Text>
            <TouchableOpacity onPress={handleCreateReminder}>
              <Text style={styles.modalSave}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Title *</Text>
              <TextInput
                style={styles.formInput}
                value={reminderForm.title}
                onChangeText={(text) => setReminderForm({ ...reminderForm, title: text })}
                placeholder="Reminder title"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Message (optional)</Text>
              <TextInput
                style={[styles.formInput, styles.formTextarea]}
                value={reminderForm.message}
                onChangeText={(text) => setReminderForm({ ...reminderForm, message: text })}
                placeholder="Additional details"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>When</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar" size={20} color="#007AFF" />
                <Text style={styles.dateButtonText}>
                  {reminderForm.date.toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </Text>
              </TouchableOpacity>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={reminderForm.date}
                mode="datetime"
                display="spinner"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setReminderForm({ ...reminderForm, date: selectedDate });
                  }
                }}
                minimumDate={new Date()}
              />
            )}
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  // Tab bar
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#fff',
    gap: 6,
  },
  tabActive: {
    backgroundColor: '#007AFF15',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  tabTextActive: {
    color: '#007AFF',
  },
  tabBadge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  tabBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  // Tab content
  tabContent: {
    flex: 1,
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  tabTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  tabActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tabAction: {
    padding: 4,
  },
  tabActionText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  // Reminders
  todaySection: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
    padding: 12,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  todayTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9500',
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FF950020',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  reminderMessage: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  reminderTime: {
    fontSize: 12,
    color: '#FF9500',
    marginTop: 4,
    fontWeight: '500',
  },
  addReminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addReminderText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyReminders: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    marginBottom: 20,
  },
  createReminderButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  createReminderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  // Settings
  settingsContent: {
    padding: 16,
  },
  settingsSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  settingsSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  settingDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  quietHoursRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  timeInput: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  // Modal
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
  modalCancel: {
    fontSize: 16,
    color: '#007AFF',
  },
  modalSave: {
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
    gap: 10,
  },
  dateButtonText: {
    fontSize: 15,
    color: '#1a1a1a',
  },
});
