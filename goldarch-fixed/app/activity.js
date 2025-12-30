import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useActivityFeed } from '../hooks/useTeam';
import { UserAvatar } from '../components/UserAvatar';

const ACTIVITY_ICONS = {
  deal_created: { name: 'add-circle', color: '#34C759' },
  deal_updated: { name: 'create', color: '#007AFF' },
  deal_stage_changed: { name: 'swap-horizontal', color: '#FF9500' },
  deal_won: { name: 'trophy', color: '#FFD700' },
  deal_lost: { name: 'close-circle', color: '#FF3B30' },
  project_created: { name: 'folder-open', color: '#34C759' },
  project_updated: { name: 'folder', color: '#007AFF' },
  task_created: { name: 'checkbox', color: '#34C759' },
  task_completed: { name: 'checkmark-circle', color: '#34C759' },
  task_assigned: { name: 'person-add', color: '#5856D6' },
  quote_created: { name: 'document-text', color: '#34C759' },
  quote_sent: { name: 'send', color: '#007AFF' },
  quote_accepted: { name: 'checkmark-done', color: '#34C759' },
  quote_rejected: { name: 'close', color: '#FF3B30' },
  supplier_added: { name: 'business', color: '#34C759' },
  supplier_updated: { name: 'business', color: '#007AFF' },
  note_added: { name: 'chatbubble', color: '#5856D6' },
  call_logged: { name: 'call', color: '#34C759' },
  email_sent: { name: 'mail', color: '#007AFF' },
  meeting_scheduled: { name: 'calendar', color: '#FF9500' },
  inventory_updated: { name: 'cube', color: '#007AFF' },
  stock_in: { name: 'arrow-down-circle', color: '#34C759' },
  stock_out: { name: 'arrow-up-circle', color: '#FF3B30' },
  comment: { name: 'chatbubble-ellipses', color: '#5856D6' },
  default: { name: 'ellipse', color: '#666' },
};

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Activity' },
  { key: 'deals', label: 'Deals' },
  { key: 'projects', label: 'Projects' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'quotes', label: 'Quotes' },
  { key: 'inventory', label: 'Inventory' },
];

function ActivityItem({ activity, onPress }) {
  const iconConfig = ACTIVITY_ICONS[activity.type] || ACTIVITY_ICONS.default;

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getActivityDescription = () => {
    const { type, metadata = {} } = activity;

    switch (type) {
      case 'deal_created':
        return `created deal "${metadata.deal_name || 'Untitled'}"`;
      case 'deal_updated':
        return `updated deal "${metadata.deal_name || 'Untitled'}"`;
      case 'deal_stage_changed':
        return `moved deal to ${metadata.new_stage || 'new stage'}`;
      case 'deal_won':
        return `won deal "${metadata.deal_name || 'Untitled'}"`;
      case 'deal_lost':
        return `lost deal "${metadata.deal_name || 'Untitled'}"`;
      case 'project_created':
        return `created project "${metadata.project_name || 'Untitled'}"`;
      case 'project_updated':
        return `updated project "${metadata.project_name || 'Untitled'}"`;
      case 'task_created':
        return `created task "${metadata.task_title || 'Untitled'}"`;
      case 'task_completed':
        return `completed task "${metadata.task_title || 'Untitled'}"`;
      case 'task_assigned':
        return `assigned task to ${metadata.assignee_name || 'team member'}`;
      case 'quote_created':
        return `created quote for ${metadata.supplier_name || 'supplier'}`;
      case 'quote_sent':
        return `sent quote to ${metadata.supplier_name || 'supplier'}`;
      case 'quote_accepted':
        return `accepted quote from ${metadata.supplier_name || 'supplier'}`;
      case 'quote_rejected':
        return `rejected quote from ${metadata.supplier_name || 'supplier'}`;
      case 'supplier_added':
        return `added supplier "${metadata.supplier_name || 'Unknown'}"`;
      case 'note_added':
        return `added a note`;
      case 'call_logged':
        return `logged a call with ${metadata.contact_name || 'contact'}`;
      case 'email_sent':
        return `sent email to ${metadata.recipient || 'contact'}`;
      case 'meeting_scheduled':
        return `scheduled meeting "${metadata.meeting_title || 'Meeting'}"`;
      case 'inventory_updated':
        return `updated inventory "${metadata.item_name || 'item'}"`;
      case 'stock_in':
        return `added ${metadata.quantity || ''} ${metadata.item_name || 'items'} to stock`;
      case 'stock_out':
        return `removed ${metadata.quantity || ''} ${metadata.item_name || 'items'} from stock`;
      default:
        return activity.description || 'performed an action';
    }
  };

  return (
    <TouchableOpacity style={styles.activityItem} onPress={onPress}>
      <View style={[styles.activityIcon, { backgroundColor: `${iconConfig.color}15` }]}>
        <Ionicons name={iconConfig.name} size={20} color={iconConfig.color} />
      </View>
      <View style={styles.activityContent}>
        <View style={styles.activityHeader}>
          {activity.user && (
            <UserAvatar
              user={activity.user}
              size={24}
              showName={false}
            />
          )}
          <Text style={styles.activityUser}>
            {activity.user?.full_name || 'System'}
          </Text>
          <Text style={styles.activityTime}>{formatTime(activity.created_at)}</Text>
        </View>
        <Text style={styles.activityDescription}>
          {getActivityDescription()}
        </Text>
        {activity.metadata?.comment && (
          <View style={styles.activityComment}>
            <Text style={styles.activityCommentText} numberOfLines={2}>
              "{activity.metadata.comment}"
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

function DateSeparator({ date }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    }
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <View style={styles.dateSeparator}>
      <View style={styles.dateLine} />
      <Text style={styles.dateText}>{formatDate(date)}</Text>
      <View style={styles.dateLine} />
    </View>
  );
}

export default function ActivityFeedScreen() {
  const router = useRouter();
  const { activities, loading, refreshing, refresh } = useActivityFeed();
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredActivities = useMemo(() => {
    if (selectedFilter === 'all') return activities;

    const filterMap = {
      deals: ['deal_created', 'deal_updated', 'deal_stage_changed', 'deal_won', 'deal_lost'],
      projects: ['project_created', 'project_updated'],
      tasks: ['task_created', 'task_completed', 'task_assigned'],
      quotes: ['quote_created', 'quote_sent', 'quote_accepted', 'quote_rejected'],
      inventory: ['inventory_updated', 'stock_in', 'stock_out'],
    };

    const types = filterMap[selectedFilter] || [];
    return activities.filter((a) => types.includes(a.type));
  }, [activities, selectedFilter]);

  const groupedActivities = useMemo(() => {
    const groups = {};
    filteredActivities.forEach((activity) => {
      const date = new Date(activity.created_at).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(activity);
    });
    return Object.entries(groups).map(([date, items]) => ({
      date,
      data: items,
    }));
  }, [filteredActivities]);

  const handleActivityPress = (activity) => {
    const { type, metadata = {} } = activity;

    if (type.startsWith('deal_') && metadata.deal_id) {
      router.push(`/deal/${metadata.deal_id}`);
    } else if (type.startsWith('project_') && metadata.project_id) {
      router.push(`/project/${metadata.project_id}`);
    } else if (type.startsWith('task_') && metadata.task_id) {
      router.push('/tasks');
    } else if (type.startsWith('quote_') && metadata.quote_id) {
      router.push(`/quote/${metadata.quote_id}`);
    } else if (type.startsWith('supplier_') && metadata.supplier_id) {
      router.push(`/supplier/${metadata.supplier_id}`);
    } else if ((type === 'inventory_updated' || type.startsWith('stock_')) && metadata.inventory_id) {
      router.push(`/inventory/${metadata.inventory_id}`);
    }
  };

  const renderItem = ({ item, index }) => {
    const showDateSeparator =
      index === 0 ||
      new Date(filteredActivities[index - 1]?.created_at).toDateString() !==
        new Date(item.created_at).toDateString();

    return (
      <>
        {showDateSeparator && <DateSeparator date={item.created_at} />}
        <ActivityItem activity={item} onPress={() => handleActivityPress(item)} />
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Activity Feed</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          data={FILTER_OPTIONS}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedFilter === item.key && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(item.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === item.key && styles.filterChipTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Activity List */}
      <FlatList
        data={filteredActivities}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#007AFF"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="pulse-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No activity yet</Text>
            <Text style={styles.emptySubtext}>
              Activity from your team will appear here
            </Text>
          </View>
        }
      />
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
  filterContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#fff',
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
  },
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e9ecef',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
    paddingHorizontal: 12,
    textTransform: 'uppercase',
  },
  activityItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  activityUser: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginLeft: 8,
    flex: 1,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  activityDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  activityComment: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  activityCommentText: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
});
