import NetInfo from '@react-native-community/netinfo';
import { Alert } from 'react-native';

let isConnected = true;
let connectionType = 'unknown';
let unsubscribe = null;

// Initialize network monitoring
export const initNetworkMonitoring = () => {
  if (unsubscribe) return; // Already initialized

  unsubscribe = NetInfo.addEventListener((state) => {
    const wasConnected = isConnected;
    isConnected = state.isConnected ?? true;
    connectionType = state.type;

    // Notify user when connection status changes
    if (wasConnected && !isConnected) {
      Alert.alert(
        'No Internet Connection',
        'Some features may not work while offline. Your changes will be synced when you reconnect.',
        [{ text: 'OK' }]
      );
    }
  });
};

// Stop monitoring
export const stopNetworkMonitoring = () => {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
};

// Check current connection status
export const checkConnection = async () => {
  try {
    const state = await NetInfo.fetch();
    isConnected = state.isConnected ?? true;
    connectionType = state.type;
    return { isConnected, connectionType };
  } catch (error) {
    console.warn('Error checking network status:', error);
    return { isConnected: true, connectionType: 'unknown' };
  }
};

// Get current status (sync)
export const getNetworkStatus = () => ({
  isConnected,
  connectionType,
});

// Wrapper for network-dependent operations
export const withNetworkCheck = async (operation, options = {}) => {
  const {
    showAlert = true,
    offlineMessage = 'This action requires an internet connection.',
    allowOffline = false
  } = options;

  const status = await checkConnection();

  if (!status.isConnected && !allowOffline) {
    if (showAlert) {
      Alert.alert('No Connection', offlineMessage);
    }
    return {
      success: false,
      error: new Error('No internet connection'),
      isOffline: true
    };
  }

  try {
    return await operation();
  } catch (error) {
    // Check if error is network-related
    if (error.message?.includes('Network') || error.message?.includes('fetch')) {
      return {
        success: false,
        error,
        isNetworkError: true
      };
    }
    throw error;
  }
};

export default {
  initNetworkMonitoring,
  stopNetworkMonitoring,
  checkConnection,
  getNetworkStatus,
  withNetworkCheck,
};
