import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useRatingHistory, formatRatingDate } from '../hooks/useRatingHistory';
import { Rating } from './Rating';

function RatingHistoryEntry({ entry, colors }) {
  const getActionIcon = () => {
    switch (entry.action) {
      case 'created':
        return { name: 'add-circle', color: '#34C759' };
      case 'updated':
        return { name: 'create', color: '#007AFF' };
      case 'notes_updated':
        return { name: 'document-text', color: '#FF9500' };
      default:
        return { name: 'star', color: '#FFB800' };
    }
  };

  const getActionLabel = () => {
    switch (entry.action) {
      case 'created':
        return 'Initial rating';
      case 'updated':
        return entry.previousRating
          ? `Changed from ${entry.previousRating} to ${entry.rating}`
          : 'Rating updated';
      case 'notes_updated':
        return 'Notes updated';
      default:
        return 'Rating changed';
    }
  };

  const icon = getActionIcon();
  const ratingChange = entry.previousRating !== null ? entry.rating - entry.previousRating : null;

  return (
    <View style={[styles.entry, { backgroundColor: colors.cardBackground }]}>
      <View style={styles.entryHeader}>
        <View style={[styles.iconContainer, { backgroundColor: icon.color + '20' }]}>
          <Ionicons name={icon.name} size={16} color={icon.color} />
        </View>
        <View style={styles.entryContent}>
          <View style={styles.ratingRow}>
            <Rating rating={entry.rating} readonly size={14} />
            {ratingChange !== null && ratingChange !== 0 && (
              <View style={[
                styles.changeBadge,
                { backgroundColor: ratingChange > 0 ? '#E8F8F0' : '#FFEEE6' }
              ]}>
                <Ionicons
                  name={ratingChange > 0 ? 'arrow-up' : 'arrow-down'}
                  size={10}
                  color={ratingChange > 0 ? '#34C759' : '#FF3B30'}
                />
                <Text style={[
                  styles.changeText,
                  { color: ratingChange > 0 ? '#34C759' : '#FF3B30' }
                ]}>
                  {Math.abs(ratingChange)}
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.actionLabel, { color: colors.textSecondary }]}>
            {getActionLabel()}
          </Text>
        </View>
        <Text style={[styles.timestamp, { color: colors.textMuted }]}>
          {formatRatingDate(entry.timestamp)}
        </Text>
      </View>
      {entry.notes && (
        <Text style={[styles.notes, { color: colors.textSecondary }]} numberOfLines={2}>
          {entry.notes}
        </Text>
      )}
    </View>
  );
}

export function RatingHistoryList({ supplierId, showHeader = true }) {
  const { colors } = useTheme();
  const { getSupplierHistory, getRatingStats, loading } = useRatingHistory();

  const history = getSupplierHistory(supplierId);
  const stats = getRatingStats(supplierId);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading history...
        </Text>
      </View>
    );
  }

  if (history.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="time-outline" size={32} color={colors.textMuted} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No rating history yet
        </Text>
        <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
          Rate this supplier to start tracking
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {showHeader && stats && (
        <View style={[styles.statsContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {stats.totalChanges}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Updates
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {stats.averageRating.toFixed(1)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Avg Rating
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <View style={styles.trendContainer}>
              {stats.ratingTrend !== 0 && (
                <Ionicons
                  name={stats.ratingTrend > 0 ? 'trending-up' : 'trending-down'}
                  size={16}
                  color={stats.ratingTrend > 0 ? '#34C759' : '#FF3B30'}
                />
              )}
              <Text style={[
                styles.statValue,
                { color: stats.ratingTrend > 0 ? '#34C759' : stats.ratingTrend < 0 ? '#FF3B30' : colors.text }
              ]}>
                {stats.ratingTrend > 0 ? '+' : ''}{stats.ratingTrend}
              </Text>
            </View>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Trend
            </Text>
          </View>
        </View>
      )}

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Rating History
      </Text>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RatingHistoryEntry entry={item} colors={colors} />}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

// Compact version for showing in modals
export function RatingHistoryCompact({ supplierId, limit = 5, onViewAll }) {
  const { colors } = useTheme();
  const { getSupplierHistory, loading } = useRatingHistory();

  const history = getSupplierHistory(supplierId).slice(0, limit);

  if (loading || history.length === 0) return null;

  return (
    <View style={styles.compactContainer}>
      <View style={styles.compactHeader}>
        <Text style={[styles.compactTitle, { color: colors.text }]}>
          Recent History
        </Text>
        {onViewAll && (
          <TouchableOpacity onPress={onViewAll}>
            <Text style={[styles.viewAllText, { color: colors.primary }]}>
              View All
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {history.map((entry) => (
        <View key={entry.id} style={styles.compactEntry}>
          <Rating rating={entry.rating} readonly size={12} />
          <Text style={[styles.compactDate, { color: colors.textMuted }]}>
            {formatRatingDate(entry.timestamp)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: '100%',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  listContent: {
    gap: 8,
  },
  entry: {
    padding: 12,
    borderRadius: 10,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  entryContent: {
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 2,
  },
  changeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  actionLabel: {
    fontSize: 13,
    marginTop: 2,
  },
  timestamp: {
    fontSize: 12,
  },
  notes: {
    fontSize: 13,
    marginTop: 8,
    marginLeft: 38,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  // Compact styles
  compactContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '500',
  },
  compactEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  compactDate: {
    fontSize: 12,
  },
});
