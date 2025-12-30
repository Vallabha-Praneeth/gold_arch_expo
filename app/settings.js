import { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useOnboarding } from '../hooks/useOnboarding';
import { useBackupRestore } from '../hooks/useBackupRestore';
import { SyncStatusRow } from '../components/SyncStatus';

const SETTINGS_KEY = 'app_settings';

const DEFAULT_SETTINGS = {
  notifications: {
    enabled: true,
    deals: true,
    tasks: true,
    quotes: true,
    inventory: true,
    team: true,
    quietHoursEnabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  },
  display: {
    compactMode: false,
    showValues: true,
    defaultView: 'list',
  },
  data: {
    autoSync: true,
    offlineMode: true,
    cacheExpiry: 24,
  },
};

function SettingsSection({ title, children, colors }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{title}</Text>
      <View style={[styles.sectionContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>{children}</View>
    </View>
  );
}

function SettingsRow({ icon, iconColor = '#666', label, value, onPress, rightElement, colors }) {
  return (
    <TouchableOpacity
      style={[styles.settingsRow, { borderBottomColor: colors.borderLight }]}
      onPress={onPress}
      disabled={!onPress && !rightElement}
    >
      <View style={styles.settingsRowLeft}>
        <View style={[styles.settingsIcon, { backgroundColor: `${iconColor}15` }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <Text style={[styles.settingsLabel, { color: colors.text }]}>{label}</Text>
      </View>
      <View style={styles.settingsRowRight}>
        {value && <Text style={[styles.settingsValue, { color: colors.textTertiary }]}>{value}</Text>}
        {rightElement}
        {onPress && !rightElement && (
          <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
        )}
      </View>
    </TouchableOpacity>
  );
}

function SettingsToggle({ icon, iconColor, label, value, onValueChange, description, colors }) {
  return (
    <View style={[styles.settingsRow, { borderBottomColor: colors.borderLight }]}>
      <View style={styles.settingsRowLeft}>
        <View style={[styles.settingsIcon, { backgroundColor: `${iconColor}15` }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <View style={styles.toggleInfo}>
          <Text style={[styles.settingsLabel, { color: colors.text }]}>{label}</Text>
          {description && <Text style={[styles.settingsDescription, { color: colors.textTertiary }]}>{description}</Text>}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primaryMedium }}
        thumbColor={value ? colors.primary : '#f4f3f4'}
      />
    </View>
  );
}

function ThemeOption({ mode, label, icon, isSelected, onPress, colors }) {
  return (
    <TouchableOpacity
      style={[
        styles.themeOption,
        { backgroundColor: colors.surfaceSecondary, borderColor: isSelected ? colors.primary : colors.border },
        isSelected && { borderWidth: 2 }
      ]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={24} color={isSelected ? colors.primary : colors.textSecondary} />
      <Text style={[styles.themeOptionLabel, { color: isSelected ? colors.primary : colors.text }]}>{label}</Text>
      {isSelected && <Ionicons name="checkmark-circle" size={18} color={colors.primary} style={styles.themeCheck} />}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { colors, themeMode, setTheme, isDark } = useTheme();
  const { resetOnboarding } = useOnboarding();
  const { createBackup, restoreBackup, loading: backupLoading, progress } = useBackupRestore();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_KEY);
      if (stored) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      setSettings(newSettings);
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
    } catch (err) {
      console.error('Error saving settings:', err);
    }
  };

  const updateNotificationSetting = (key, value) => {
    const newSettings = {
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const updateDisplaySetting = (key, value) => {
    const newSettings = {
      ...settings,
      display: {
        ...settings.display,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const updateDataSetting = (key, value) => {
    const newSettings = {
      ...settings,
      data: {
        ...settings.data,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. You will need an internet connection to reload data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              const keys = await AsyncStorage.getAllKeys();
              const cacheKeys = keys.filter(
                (k) => k !== SETTINGS_KEY && k !== 'auth_session'
              );
              await AsyncStorage.multiRemove(cacheKeys);
              Alert.alert('Success', 'Cache cleared successfully');
            } catch (err) {
              Alert.alert('Error', 'Failed to clear cache');
            }
          },
        },
      ]
    );
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/auth/login');
          },
        },
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'This will reset all settings to default values.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => saveSettings(DEFAULT_SETTINGS),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Appearance Section */}
        <SettingsSection title="Appearance" colors={colors}>
          <View style={[styles.themeSelector, { borderBottomColor: colors.borderLight }]}>
            <ThemeOption
              mode="light"
              label="Light"
              icon="sunny"
              isSelected={themeMode === 'light'}
              onPress={() => setTheme('light')}
              colors={colors}
            />
            <ThemeOption
              mode="dark"
              label="Dark"
              icon="moon"
              isSelected={themeMode === 'dark'}
              onPress={() => setTheme('dark')}
              colors={colors}
            />
            <ThemeOption
              mode="system"
              label="Auto"
              icon="phone-portrait"
              isSelected={themeMode === 'system'}
              onPress={() => setTheme('system')}
              colors={colors}
            />
          </View>
        </SettingsSection>

        {/* Account Section */}
        <SettingsSection title="Account" colors={colors}>
          <SettingsRow
            icon="person"
            iconColor={colors.primary}
            label="Profile"
            value={user?.full_name || 'Guest'}
            onPress={() => router.push('/profile')}
            colors={colors}
          />
          <SettingsRow
            icon="people"
            iconColor="#5856D6"
            label="Team"
            onPress={() => router.push('/team')}
            colors={colors}
          />
          <SettingsRow
            icon="pulse"
            iconColor={colors.warning}
            label="Activity Feed"
            onPress={() => router.push('/activity')}
            colors={colors}
          />
        </SettingsSection>

        {/* Notifications Section */}
        <SettingsSection title="Notifications" colors={colors}>
          <SettingsToggle
            icon="notifications"
            iconColor={colors.error}
            label="Push Notifications"
            description="Enable all push notifications"
            value={settings.notifications.enabled}
            onValueChange={(v) => updateNotificationSetting('enabled', v)}
            colors={colors}
          />
          {settings.notifications.enabled && (
            <>
              <SettingsToggle
                icon="briefcase"
                iconColor={colors.primary}
                label="Deals"
                value={settings.notifications.deals}
                onValueChange={(v) => updateNotificationSetting('deals', v)}
                colors={colors}
              />
              <SettingsToggle
                icon="checkbox"
                iconColor={colors.success}
                label="Tasks"
                value={settings.notifications.tasks}
                onValueChange={(v) => updateNotificationSetting('tasks', v)}
                colors={colors}
              />
              <SettingsToggle
                icon="document-text"
                iconColor={colors.warning}
                label="Quotes"
                value={settings.notifications.quotes}
                onValueChange={(v) => updateNotificationSetting('quotes', v)}
                colors={colors}
              />
              <SettingsToggle
                icon="cube"
                iconColor="#5856D6"
                label="Inventory"
                value={settings.notifications.inventory}
                onValueChange={(v) => updateNotificationSetting('inventory', v)}
                colors={colors}
              />
              <SettingsToggle
                icon="moon"
                iconColor={colors.textSecondary}
                label="Quiet Hours"
                description="Mute notifications during set hours"
                value={settings.notifications.quietHoursEnabled}
                onValueChange={(v) => updateNotificationSetting('quietHoursEnabled', v)}
                colors={colors}
              />
            </>
          )}
        </SettingsSection>

        {/* Display Section */}
        <SettingsSection title="Display" colors={colors}>
          <SettingsToggle
            icon="contract"
            iconColor={colors.primary}
            label="Compact Mode"
            description="Show more items in lists"
            value={settings.display.compactMode}
            onValueChange={(v) => updateDisplaySetting('compactMode', v)}
            colors={colors}
          />
          <SettingsToggle
            icon="cash"
            iconColor={colors.success}
            label="Show Values"
            description="Display monetary values in lists"
            value={settings.display.showValues}
            onValueChange={(v) => updateDisplaySetting('showValues', v)}
            colors={colors}
          />
          <SettingsRow
            icon="grid"
            iconColor={colors.warning}
            label="Default View"
            value={settings.display.defaultView === 'list' ? 'List' : 'Grid'}
            onPress={() => {
              const newView = settings.display.defaultView === 'list' ? 'grid' : 'list';
              updateDisplaySetting('defaultView', newView);
            }}
            colors={colors}
          />
        </SettingsSection>

        {/* Data & Storage Section */}
        <SettingsSection title="Data & Storage" colors={colors}>
          <View style={{ paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.borderLight }}>
            <SyncStatusRow />
          </View>
          <SettingsToggle
            icon="sync"
            iconColor={colors.primary}
            label="Auto Sync"
            description="Automatically sync data in background"
            value={settings.data.autoSync}
            onValueChange={(v) => updateDataSetting('autoSync', v)}
            colors={colors}
          />
          <SettingsToggle
            icon="cloud-offline"
            iconColor={colors.textSecondary}
            label="Offline Mode"
            description="Cache data for offline access"
            value={settings.data.offlineMode}
            onValueChange={(v) => updateDataSetting('offlineMode', v)}
            colors={colors}
          />
          <SettingsRow
            icon="cloud-upload"
            iconColor={colors.success}
            label="Backup Data"
            value={backupLoading ? `${Math.round(progress)}%` : ''}
            onPress={createBackup}
            colors={colors}
          />
          <SettingsRow
            icon="cloud-download"
            iconColor={colors.primary}
            label="Restore Data"
            onPress={restoreBackup}
            colors={colors}
          />
          <SettingsRow
            icon="trash"
            iconColor={colors.error}
            label="Clear Cache"
            onPress={handleClearCache}
            colors={colors}
          />
        </SettingsSection>

        {/* About Section */}
        <SettingsSection title="About" colors={colors}>
          <SettingsRow
            icon="information-circle"
            iconColor={colors.primary}
            label="App Version"
            value="1.0.0"
            colors={colors}
          />
          <SettingsRow
            icon="play-circle"
            iconColor={colors.success}
            label="Replay Tutorial"
            onPress={async () => {
              await resetOnboarding();
              router.replace('/onboarding');
            }}
            colors={colors}
          />
          <SettingsRow
            icon="document"
            iconColor={colors.textSecondary}
            label="Terms of Service"
            onPress={() => {}}
            colors={colors}
          />
          <SettingsRow
            icon="shield-checkmark"
            iconColor={colors.textSecondary}
            label="Privacy Policy"
            onPress={() => {}}
            colors={colors}
          />
          <SettingsRow
            icon="help-circle"
            iconColor={colors.textSecondary}
            label="Help & Support"
            onPress={() => {}}
            colors={colors}
          />
        </SettingsSection>

        {/* Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity style={[styles.resetButton, { borderColor: colors.border, backgroundColor: colors.surface }]} onPress={handleResetSettings}>
            <Text style={[styles.resetButtonText, { color: colors.textSecondary }]}>Reset to Default Settings</Text>
          </TouchableOpacity>

          {user && (
            <TouchableOpacity style={[styles.signOutButton, { backgroundColor: colors.errorLight }]} onPress={handleSignOut}>
              <Ionicons name="log-out-outline" size={20} color={colors.error} />
              <Text style={[styles.signOutText, { color: colors.error }]}>Sign Out</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>Gold.Arch Suppliers App</Text>
          <Text style={[styles.footerSubtext, { color: colors.textTertiary }]}>Made with care for your business</Text>
        </View>
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  sectionContent: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e9ecef',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingsRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  toggleInfo: {
    flex: 1,
  },
  settingsLabel: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  settingsDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  settingsRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingsValue: {
    fontSize: 15,
    color: '#999',
  },
  actionsSection: {
    padding: 16,
    gap: 12,
  },
  resetButton: {
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#fff',
  },
  resetButtonText: {
    fontSize: 15,
    color: '#666',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FF3B3010',
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  themeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    gap: 12,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  themeOptionLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
  },
  themeCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
});
