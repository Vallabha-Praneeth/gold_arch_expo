import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useOfflineSync, formatSyncTime } from '../hooks/useOfflineSync';

export function SyncStatusBanner() {
  const { colors } = useTheme();
  const { isOnline, pendingCount, syncing, lastSyncTime, syncPendingChanges } = useOfflineSync();

  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <View style={[
      styles.banner,
      { backgroundColor: isOnline ? colors.warning + '20' : colors.error + '20' }
    ]}>
      <View style={styles.bannerContent}>
        <Ionicons
          name={isOnline ? 'cloud-upload-outline' : 'cloud-offline-outline'}
          size={18}
          color={isOnline ? colors.warning : colors.error}
        />
        <Text style={[styles.bannerText, { color: isOnline ? colors.warning : colors.error }]}>
          {!isOnline
            ? 'You are offline'
            : `${pendingCount} pending change${pendingCount !== 1 ? 's' : ''}`}
        </Text>
      </View>
      {isOnline && pendingCount > 0 && (
        <TouchableOpacity onPress={syncPendingChanges} disabled={syncing}>
          {syncing ? (
            <ActivityIndicator size="small" color={colors.warning} />
          ) : (
            <Text style={[styles.syncButton, { color: colors.warning }]}>Sync Now</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

export function SyncStatusIndicator({ compact = false }) {
  const { colors } = useTheme();
  const { isOnline, pendingCount, syncing, lastSyncTime } = useOfflineSync();

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={[
          styles.statusDot,
          { backgroundColor: isOnline ? colors.success : colors.error }
        ]} />
        {pendingCount > 0 && (
          <View style={[styles.pendingBadge, { backgroundColor: colors.warning }]}>
            <Text style={styles.pendingText}>{pendingCount}</Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.cardBackground }]}>
      <View style={styles.row}>
        <View style={styles.statusRow}>
          <View style={[
            styles.statusDot,
            { backgroundColor: isOnline ? colors.success : colors.error }
          ]} />
          <Text style={[styles.statusText, { color: colors.text }]}>
            {isOnline ? 'Connected' : 'Offline'}
          </Text>
        </View>
        {syncing && (
          <ActivityIndicator size="small" color={colors.primary} />
        )}
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={14} color={colors.textMuted} />
        <Text style={[styles.infoText, { color: colors.textMuted }]}>
          Last sync: {formatSyncTime(lastSyncTime)}
        </Text>
      </View>

      {pendingCount > 0 && (
        <View style={styles.infoRow}>
          <Ionicons name="cloud-upload-outline" size={14} color={colors.warning} />
          <Text style={[styles.infoText, { color: colors.warning }]}>
            {pendingCount} pending change{pendingCount !== 1 ? 's' : ''}
          </Text>
        </View>
      )}
    </View>
  );
}

export function SyncStatusRow({ onPress }) {
  const { colors } = useTheme();
  const { isOnline, pendingCount, failedCount, syncing, lastSyncTime, syncPendingChanges } = useOfflineSync();

  const getStatusColor = () => {
    if (!isOnline) return colors.error;
    if (failedCount > 0) return colors.error;
    if (pendingCount > 0) return colors.warning;
    return colors.success;
  };

  const getStatusText = () => {
    if (!isOnline) return 'Offline';
    if (syncing) return 'Syncing...';
    if (failedCount > 0) return `${failedCount} failed`;
    if (pendingCount > 0) return `${pendingCount} pending`;
    return 'All synced';
  };

  return (
    <TouchableOpacity
      style={[styles.rowContainer, { backgroundColor: colors.cardBackground }]}
      onPress={onPress || (isOnline && pendingCount > 0 ? syncPendingChanges : null)}
      disabled={!onPress && (!isOnline || pendingCount === 0)}
    >
      <View style={styles.rowLeft}>
        <View style={[styles.iconContainer, { backgroundColor: getStatusColor() + '20' }]}>
          <Ionicons
            name={isOnline ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={20}
            color={getStatusColor()}
          />
        </View>
        <View>
          <Text style={[styles.rowTitle, { color: colors.text }]}>Sync Status</Text>
          <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]}>
            Last sync: {formatSyncTime(lastSyncTime)}
          </Text>
        </View>
      </View>
      <View style={styles.rowRight}>
        {syncing ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <>
            <Text style={[styles.statusLabel, { color: getStatusColor() }]}>
              {getStatusText()}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Banner styles
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerText: {
    fontSize: 14,
    fontWeight: '500',
  },
  syncButton: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pendingBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 18,
    alignItems: 'center',
  },
  pendingText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },

  // Full indicator styles
  container: {
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 13,
  },

  // Row styles
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
});
