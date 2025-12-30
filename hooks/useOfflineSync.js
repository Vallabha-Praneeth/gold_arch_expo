import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const PENDING_CHANGES_KEY = 'offline_pending_changes';
const LAST_SYNC_KEY = 'offline_last_sync';
const SYNC_STATUS_KEY = 'offline_sync_status';

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingChanges, setPendingChanges] = useState([]);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const syncInProgress = useRef(false);

  // Load pending changes on mount
  useEffect(() => {
    loadPendingChanges();
    loadLastSyncTime();
  }, []);

  // Network status listener
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const wasOffline = !isOnline;
      setIsOnline(state.isConnected && state.isInternetReachable !== false);

      // Auto-sync when coming back online
      if (wasOffline && state.isConnected && pendingChanges.length > 0) {
        syncPendingChanges();
      }
    });

    // Check initial status
    NetInfo.fetch().then(state => {
      setIsOnline(state.isConnected && state.isInternetReachable !== false);
    });

    return () => unsubscribe();
  }, [isOnline, pendingChanges]);

  const loadPendingChanges = async () => {
    try {
      const stored = await AsyncStorage.getItem(PENDING_CHANGES_KEY);
      if (stored) {
        setPendingChanges(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Error loading pending changes:', err);
    }
  };

  const loadLastSyncTime = async () => {
    try {
      const stored = await AsyncStorage.getItem(LAST_SYNC_KEY);
      if (stored) {
        setLastSyncTime(new Date(stored));
      }
    } catch (err) {
      console.error('Error loading last sync time:', err);
    }
  };

  const savePendingChanges = async (changes) => {
    try {
      await AsyncStorage.setItem(PENDING_CHANGES_KEY, JSON.stringify(changes));
      setPendingChanges(changes);
    } catch (err) {
      console.error('Error saving pending changes:', err);
    }
  };

  const updateLastSyncTime = async () => {
    const now = new Date();
    try {
      await AsyncStorage.setItem(LAST_SYNC_KEY, now.toISOString());
      setLastSyncTime(now);
    } catch (err) {
      console.error('Error saving last sync time:', err);
    }
  };

  // Add a change to the pending queue
  const queueChange = useCallback(async (type, entityType, entityId, data) => {
    const change = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type, // 'create', 'update', 'delete'
      entityType, // 'supplier', 'rating', 'note', etc.
      entityId,
      data,
      timestamp: new Date().toISOString(),
      retryCount: 0,
    };

    const newChanges = [...pendingChanges, change];
    await savePendingChanges(newChanges);

    // Try to sync immediately if online
    if (isOnline) {
      syncPendingChanges();
    }

    return change;
  }, [pendingChanges, isOnline]);

  // Remove a change from the queue
  const removeChange = useCallback(async (changeId) => {
    const newChanges = pendingChanges.filter(c => c.id !== changeId);
    await savePendingChanges(newChanges);
  }, [pendingChanges]);

  // Sync all pending changes
  const syncPendingChanges = useCallback(async (syncHandler) => {
    if (syncInProgress.current || !isOnline || pendingChanges.length === 0) {
      return { success: true, synced: 0, failed: 0 };
    }

    syncInProgress.current = true;
    setSyncing(true);
    setSyncError(null);

    let synced = 0;
    let failed = 0;
    const remainingChanges = [];

    for (const change of pendingChanges) {
      try {
        if (syncHandler) {
          await syncHandler(change);
        }
        synced++;
      } catch (err) {
        console.error('Sync error for change:', change.id, err);

        // Retry logic - keep if under 3 retries
        if (change.retryCount < 3) {
          remainingChanges.push({
            ...change,
            retryCount: change.retryCount + 1,
            lastError: err.message,
          });
        } else {
          // Mark as permanently failed after 3 retries
          remainingChanges.push({
            ...change,
            failed: true,
            lastError: err.message,
          });
        }
        failed++;
      }
    }

    await savePendingChanges(remainingChanges);

    if (synced > 0) {
      await updateLastSyncTime();
    }

    if (failed > 0) {
      setSyncError(`${failed} change(s) failed to sync`);
    }

    setSyncing(false);
    syncInProgress.current = false;

    return { success: failed === 0, synced, failed };
  }, [isOnline, pendingChanges]);

  // Clear all pending changes (use with caution)
  const clearPendingChanges = useCallback(async () => {
    await savePendingChanges([]);
  }, []);

  // Get pending changes count by entity type
  const getPendingCountByType = useCallback((entityType) => {
    return pendingChanges.filter(c => c.entityType === entityType && !c.failed).length;
  }, [pendingChanges]);

  // Check if specific entity has pending changes
  const hasPendingChanges = useCallback((entityType, entityId) => {
    return pendingChanges.some(
      c => c.entityType === entityType && c.entityId === entityId && !c.failed
    );
  }, [pendingChanges]);

  return {
    isOnline,
    pendingChanges,
    pendingCount: pendingChanges.filter(c => !c.failed).length,
    failedCount: pendingChanges.filter(c => c.failed).length,
    lastSyncTime,
    syncing,
    syncError,
    queueChange,
    removeChange,
    syncPendingChanges,
    clearPendingChanges,
    getPendingCountByType,
    hasPendingChanges,
  };
}

// Format last sync time for display
export function formatSyncTime(date) {
  if (!date) return 'Never synced';

  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
