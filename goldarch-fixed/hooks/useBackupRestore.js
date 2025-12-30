import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Alert } from 'react-native';

const BACKUP_VERSION = '1.0.0';

// Keys to include in backup
const BACKUP_KEYS = [
  'app_settings',
  'rating_history',
  'offline_pending_changes',
  'supplier_notes',
  'communication_history',
  'onboarding_completed',
  'goldarch_suppliers_cache_v4_supabase',
  'goldarch_suppliers_cache_time_v4_supabase',
];

export function useBackupRestore() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Create a backup of all app data
  const createBackup = useCallback(async () => {
    setLoading(true);
    setProgress(0);

    try {
      const backup = {
        version: BACKUP_VERSION,
        createdAt: new Date().toISOString(),
        appName: 'Gold.Arch Suppliers',
        data: {},
      };

      // Collect all data
      const allKeys = await AsyncStorage.getAllKeys();
      const keysToBackup = allKeys.filter(key =>
        BACKUP_KEYS.some(pattern => key.includes(pattern) || key === pattern)
      );

      for (let i = 0; i < keysToBackup.length; i++) {
        const key = keysToBackup[i];
        try {
          const value = await AsyncStorage.getItem(key);
          if (value) {
            backup.data[key] = JSON.parse(value);
          }
        } catch (e) {
          // Store as string if not valid JSON
          const value = await AsyncStorage.getItem(key);
          if (value) {
            backup.data[key] = value;
          }
        }
        setProgress(((i + 1) / keysToBackup.length) * 100);
      }

      // Create backup file
      const fileName = `goldarch_backup_${new Date().toISOString().split('T')[0]}.json`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(
        filePath,
        JSON.stringify(backup, null, 2),
        { encoding: FileSystem.EncodingType.UTF8 }
      );

      // Share the backup file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'application/json',
          dialogTitle: 'Save Backup File',
          UTI: 'public.json',
        });
      } else {
        Alert.alert('Success', `Backup saved to: ${filePath}`);
      }

      return { success: true, path: filePath };
    } catch (error) {
      console.error('Backup error:', error);
      Alert.alert('Backup Failed', error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
      setProgress(0);
    }
  }, []);

  // Restore from a backup file
  const restoreBackup = useCallback(async () => {
    setLoading(true);
    setProgress(0);

    try {
      // Pick a backup file
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setLoading(false);
        return { success: false, canceled: true };
      }

      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const backup = JSON.parse(content);

      // Validate backup format
      if (!backup.version || !backup.data) {
        throw new Error('Invalid backup file format');
      }

      // Confirm restore
      return new Promise((resolve) => {
        Alert.alert(
          'Restore Backup',
          `This will restore data from ${new Date(backup.createdAt).toLocaleDateString()}. This will overwrite your current data. Continue?`,
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                setLoading(false);
                resolve({ success: false, canceled: true });
              },
            },
            {
              text: 'Restore',
              style: 'destructive',
              onPress: async () => {
                try {
                  const keys = Object.keys(backup.data);
                  for (let i = 0; i < keys.length; i++) {
                    const key = keys[i];
                    const value = backup.data[key];
                    await AsyncStorage.setItem(
                      key,
                      typeof value === 'string' ? value : JSON.stringify(value)
                    );
                    setProgress(((i + 1) / keys.length) * 100);
                  }

                  Alert.alert(
                    'Restore Complete',
                    'Your data has been restored. Please restart the app for changes to take effect.',
                    [{ text: 'OK' }]
                  );

                  resolve({ success: true });
                } catch (err) {
                  Alert.alert('Restore Failed', err.message);
                  resolve({ success: false, error: err.message });
                } finally {
                  setLoading(false);
                  setProgress(0);
                }
              },
            },
          ]
        );
      });
    } catch (error) {
      console.error('Restore error:', error);
      Alert.alert('Restore Failed', error.message);
      setLoading(false);
      return { success: false, error: error.message };
    }
  }, []);

  // Get backup info (last backup date, size estimate)
  const getBackupInfo = useCallback(async () => {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const keysToBackup = allKeys.filter(key =>
        BACKUP_KEYS.some(pattern => key.includes(pattern) || key === pattern)
      );

      let totalSize = 0;
      for (const key of keysToBackup) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += value.length;
        }
      }

      return {
        keyCount: keysToBackup.length,
        estimatedSize: formatBytes(totalSize),
        keys: keysToBackup,
      };
    } catch (error) {
      console.error('Get backup info error:', error);
      return null;
    }
  }, []);

  return {
    loading,
    progress,
    createBackup,
    restoreBackup,
    getBackupInfo,
  };
}

// Format bytes to human readable
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
