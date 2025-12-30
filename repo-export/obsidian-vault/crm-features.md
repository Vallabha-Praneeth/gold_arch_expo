# CRM Features - Customer Relationship Management

## 📋 Overview

This document details all CRM (Customer Relationship Management) features that transform the supplier directory into a comprehensive construction project CRM system.

**CRM Philosophy:** Track every interaction, never miss a follow-up, understand supplier performance, and make data-driven decisions.

---

## 🎯 CRM Feature Set

### Core CRM Capabilities

1. **Activity Tracking** - Timeline of all supplier interactions
2. **Deal Pipeline** - Visual kanban board for quote → order tracking
3. **Task Management** - Reminders, follow-ups, and action items
4. **Communication Hub** - Internal notes, @mentions, email templates
5. **Analytics Dashboard** - KPIs, charts, performance insights

---

## 📊 Feature 1: Activity Tracking

### Purpose
Track every interaction with suppliers to maintain a complete history and never lose context.

### Activity Types

| Type | Description | Icon | Use Case |
|------|-------------|------|----------|
| **Call** | Phone conversation | 📞 | "Called ABC Doors about quote" |
| **Email** | Email communication | ✉️ | "Sent specifications to supplier" |
| **Meeting** | In-person or virtual meeting | 🤝 | "Site visit with contractor" |
| **Quote Request** | Requested a quote | 📄 | "Requested quote for 50 doors" |
| **Quote Received** | Received quote from supplier | 📥 | "Received quote #1234" |
| **Order Placed** | Purchase order sent | 🛒 | "Placed order for delivery" |
| **Delivery** | Goods delivered | 📦 | "Materials arrived on site" |
| **Payment** | Payment processed | 💰 | "Paid invoice #5678" |
| **Note** | General note/observation | 📝 | "Supplier quality excellent" |
| **Rating Change** | Updated supplier rating | ⭐ | "Upgraded rating to 4.5/5" |

### Database Schema

Referenced in [Migration Plan](./migration-plan.md) - Activities table

### UI Components

#### Activity Timeline Screen

```javascript
// app/supplier/[id]/activity.js

export default function SupplierActivityScreen({ supplierId }) {
  const [activities, setActivities] = useState([]);
  const [filter, setFilter] = useState('all'); // all, calls, emails, meetings, etc.
  const [showAddModal, setShowAddModal] = useState(false);

  async function loadActivities() {
    const { data } = await supabase
      .from('activities')
      .select(`
        *,
        user:profiles(full_name, avatar_url, role),
        supplier:suppliers(name)
      `)
      .eq('supplier_id', supplierId)
      .order('created_at', { ascending: false });

    setActivities(data);
  }

  useEffect(() => {
    loadActivities();

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('activities')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'activities',
        filter: `supplier_id=eq.${supplierId}`,
      }, payload => {
        setActivities(prev => [payload.new, ...prev]);
      })
      .subscribe();

    return () => subscription.unsubscribe();
  }, [supplierId]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with filter chips */}
      <View style={styles.header}>
        <Text style={styles.title}>Activity Timeline</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add-circle" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        <FilterChip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
        <FilterChip label="Calls" active={filter === 'call'} onPress={() => setFilter('call')} />
        <FilterChip label="Emails" active={filter === 'email'} onPress={() => setFilter('email')} />
        <FilterChip label="Meetings" active={filter === 'meeting'} onPress={() => setFilter('meeting')} />
        <FilterChip label="Orders" active={filter === 'order_placed'} onPress={() => setFilter('order_placed')} />
      </ScrollView>

      {/* Activity timeline */}
      <FlatList
        data={activities.filter(a => filter === 'all' || a.activity_type === filter)}
        renderItem={({ item, index }) => (
          <ActivityItem activity={item} isLast={index === activities.length - 1} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title="No activities yet"
            subtitle="Log your first interaction with this supplier"
          />
        }
      />

      {/* Add Activity Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <AddActivityForm
          supplierId={supplierId}
          onClose={() => setShowAddModal(false)}
          onSave={() => {
            setShowAddModal(false);
            loadActivities();
          }}
        />
      </Modal>
    </SafeAreaView>
  );
}
```

#### Activity Item Component

```javascript
function ActivityItem({ activity, isLast }) {
  const getActivityIcon = (type) => {
    const icons = {
      call: 'call',
      email: 'mail',
      meeting: 'people',
      quote_request: 'document-text',
      quote_received: 'file-tray-full',
      order_placed: 'cart',
      delivery: 'cube',
      payment: 'cash',
      note: 'chatbubble-ellipses',
      rating_change: 'star',
    };
    return icons[type] || 'ellipse';
  };

  const getActivityColor = (type) => {
    const colors = {
      call: '#34C759',
      email: '#007AFF',
      meeting: '#5856D6',
      quote_request: '#FF9500',
      quote_received: '#FF9500',
      order_placed: '#30B0C7',
      delivery: '#32ADE6',
      payment: '#34C759',
      note: '#8E8E93',
      rating_change: '#FF9500',
    };
    return colors[type] || '#8E8E93';
  };

  const getOutcomeBadge = (outcome) => {
    if (!outcome) return null;

    const config = {
      positive: { color: '#34C759', label: 'Positive' },
      neutral: { color: '#8E8E93', label: 'Neutral' },
      negative: { color: '#FF3B30', label: 'Negative' },
    };

    const { color, label } = config[outcome];
    return (
      <View style={[styles.outcomeBadge, { backgroundColor: color + '20' }]}>
        <Text style={[styles.outcomeText, { color }]}>{label}</Text>
      </View>
    );
  };

  return (
    <View style={styles.activityItem}>
      {/* Timeline line */}
      <View style={styles.timelineColumn}>
        <View
          style={[
            styles.activityDot,
            { backgroundColor: getActivityColor(activity.activity_type) },
          ]}
        >
          <Ionicons
            name={getActivityIcon(activity.activity_type)}
            size={14}
            color="#fff"
          />
        </View>
        {!isLast && <View style={styles.timelineLine} />}
      </View>

      {/* Activity content */}
      <View style={styles.activityContent}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityTitle}>{activity.title}</Text>
          {getOutcomeBadge(activity.outcome)}
        </View>

        {activity.description && (
          <Text style={styles.activityDescription}>{activity.description}</Text>
        )}

        {/* Attachments */}
        {activity.attachment_urls && activity.attachment_urls.length > 0 && (
          <View style={styles.attachments}>
            {activity.attachment_urls.map((url, index) => (
              <TouchableOpacity key={index} style={styles.attachment}>
                <Ionicons name="document" size={16} color="#007AFF" />
                <Text style={styles.attachmentText}>Attachment {index + 1}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Follow-up reminder */}
        {activity.next_follow_up_date && (
          <View style={styles.followUpBadge}>
            <Ionicons name="alarm" size={14} color="#FF9500" />
            <Text style={styles.followUpText}>
              Follow up: {formatDate(activity.next_follow_up_date)}
            </Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.activityFooter}>
          {activity.user?.avatar_url ? (
            <Image
              source={{ uri: activity.user.avatar_url }}
              style={styles.userAvatar}
            />
          ) : (
            <View style={styles.userAvatarPlaceholder}>
              <Text style={styles.userInitial}>
                {activity.user?.full_name?.[0] || '?'}
              </Text>
            </View>
          )}
          <Text style={styles.activityUser}>{activity.user?.full_name}</Text>
          <Text style={styles.activityTime}>
            {formatRelativeTime(activity.created_at)}
          </Text>
        </View>
      </View>
    </View>
  );
}
```

#### Add Activity Form

```javascript
function AddActivityForm({ supplierId, projectId, onClose, onSave }) {
  const [type, setType] = useState('call');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [outcome, setOutcome] = useState(null);
  const [followUpDate, setFollowUpDate] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const { profile } = useAuth();

  async function handleSave() {
    const { error } = await supabase.from('activities').insert({
      supplier_id: supplierId,
      project_id: projectId,
      user_id: profile.id,
      activity_type: type,
      title,
      description,
      outcome,
      next_follow_up_date: followUpDate,
      attachment_urls: attachments,
    });

    if (!error) {
      onSave();

      // Auto-create task if follow-up is set
      if (followUpDate) {
        await supabase.from('tasks').insert({
          title: `Follow up: ${title}`,
          description: `Follow up on activity with ${supplierId}`,
          supplier_id: supplierId,
          assigned_to: profile.id,
          due_date: followUpDate,
          priority: 'medium',
        });
      }
    }
  }

  return (
    <SafeAreaView style={styles.formContainer}>
      <View style={styles.formHeader}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.formTitle}>Log Activity</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.formContent}>
        {/* Activity Type Selector */}
        <Text style={styles.label}>Activity Type</Text>
        <View style={styles.typeGrid}>
          {activityTypes.map(t => (
            <TouchableOpacity
              key={t.value}
              style={[styles.typeButton, type === t.value && styles.typeButtonActive]}
              onPress={() => setType(t.value)}
            >
              <Ionicons
                name={t.icon}
                size={20}
                color={type === t.value ? '#007AFF' : '#8E8E93'}
              />
              <Text
                style={[
                  styles.typeLabel,
                  type === t.value && styles.typeLabelActive,
                ]}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Title */}
        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Called about quote"
          value={title}
          onChangeText={setTitle}
        />

        {/* Description */}
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Add details about this interaction..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        {/* Outcome */}
        <Text style={styles.label}>Outcome</Text>
        <View style={styles.outcomeButtons}>
          <OutcomeButton
            label="Positive"
            icon="happy"
            color="#34C759"
            active={outcome === 'positive'}
            onPress={() => setOutcome('positive')}
          />
          <OutcomeButton
            label="Neutral"
            icon="remove-circle"
            color="#8E8E93"
            active={outcome === 'neutral'}
            onPress={() => setOutcome('neutral')}
          />
          <OutcomeButton
            label="Negative"
            icon="sad"
            color="#FF3B30"
            active={outcome === 'negative'}
            onPress={() => setOutcome('negative')}
          />
        </View>

        {/* Follow-up Date */}
        <Text style={styles.label}>Follow-up Reminder</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => {
            // Show date picker
          }}
        >
          <Ionicons name="calendar" size={20} color="#007AFF" />
          <Text style={styles.dateText}>
            {followUpDate ? formatDate(followUpDate) : 'Set follow-up date'}
          </Text>
        </TouchableOpacity>

        {/* Attachments */}
        <Text style={styles.label}>Attachments</Text>
        <TouchableOpacity
          style={styles.attachmentButton}
          onPress={async () => {
            const result = await DocumentPicker.getDocumentAsync();
            if (result.type === 'success') {
              // Upload to Supabase Storage
              const file = result.assets[0];
              const { data } = await supabase.storage
                .from('activity-attachments')
                .upload(`${supplierId}/${Date.now()}_${file.name}`, file.uri);

              setAttachments([...attachments, data.path]);
            }
          }}
        >
          <Ionicons name="attach" size={20} color="#007AFF" />
          <Text style={styles.attachmentButtonText}>Add Attachment</Text>
        </TouchableOpacity>

        {attachments.map((att, index) => (
          <View key={index} style={styles.attachmentItem}>
            <Text style={styles.attachmentName}>{att.split('/').pop()}</Text>
            <TouchableOpacity onPress={() => {
              setAttachments(attachments.filter((_, i) => i !== index));
            }}>
              <Ionicons name="close-circle" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const activityTypes = [
  { value: 'call', label: 'Call', icon: 'call' },
  { value: 'email', label: 'Email', icon: 'mail' },
  { value: 'meeting', label: 'Meeting', icon: 'people' },
  { value: 'quote_request', label: 'Quote Request', icon: 'document-text' },
  { value: 'quote_received', label: 'Quote Received', icon: 'file-tray-full' },
  { value: 'order_placed', label: 'Order', icon: 'cart' },
  { value: 'delivery', label: 'Delivery', icon: 'cube' },
  { value: 'payment', label: 'Payment', icon: 'cash' },
  { value: 'note', label: 'Note', icon: 'chatbubble-ellipses' },
];
```

### Key Features

✅ **Real-time updates** - New activities appear instantly
✅ **Filter by type** - Quickly find calls, emails, meetings
✅ **Outcome tracking** - Mark interactions as positive/neutral/negative
✅ **Follow-up reminders** - Auto-create tasks for follow-ups
✅ **Attachments** - Upload relevant documents
✅ **Timeline view** - Chronological history with visual indicators

---

## 💼 Feature 2: Deal Pipeline

### Purpose
Visual kanban board to track quotes, negotiations, and orders from inquiry to delivery.

### Deal Stages

```
Inquiry → Quote Requested → Quote Received → Negotiating →
PO Sent → Confirmed → In Production → Shipped → Delivered →
Completed (or Lost)
```

### Database Schema

Referenced in [Migration Plan](./migration-plan.md) - Deals & Quotes tables

### UI Components

#### Pipeline Kanban Board

```javascript
// app/deals/pipeline.js

export default function PipelineScreen() {
  const [deals, setDeals] = useState([]);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [viewMode, setViewMode] = useState('kanban'); // kanban or list

  const stages = [
    { key: 'inquiry', label: 'Inquiry', color: '#8E8E93' },
    { key: 'quote_requested', label: 'Quote Requested', color: '#FF9500' },
    { key: 'quote_received', label: 'Quote Received', color: '#30B0C7' },
    { key: 'negotiating', label: 'Negotiating', color: '#5856D6' },
    { key: 'po_sent', label: 'PO Sent', color: '#007AFF' },
    { key: 'confirmed', label: 'Confirmed', color: '#32ADE6' },
    { key: 'in_production', label: 'In Production', color: '#FF9500' },
    { key: 'shipped', label: 'Shipped', color: '#5AC8FA' },
    { key: 'delivered', label: 'Delivered', color: '#34C759' },
  ];

  async function loadDeals() {
    const { data } = await supabase
      .from('deals')
      .select(`
        *,
        supplier:suppliers(name, city, logo_url),
        project:projects(name),
        quotes(count)
      `)
      .not('stage', 'in', '(completed,lost)')
      .order('expected_close_date');

    setDeals(data);
  }

  const getDealsByStage = (stage) => {
    return deals.filter(d => d.stage === stage);
  };

  const getTotalValue = (stage) => {
    return getDealsByStage(stage).reduce((sum, d) => sum + (d.estimated_value || 0), 0);
  };

  async function moveDeal(dealId, newStage) {
    await supabase
      .from('deals')
      .update({ stage: newStage })
      .eq('id', dealId);

    // Log activity
    await supabase.from('activities').insert({
      deal_id: dealId,
      activity_type: 'note',
      title: `Deal moved to ${newStage}`,
      user_id: (await supabase.auth.getUser()).data.user.id,
    });

    loadDeals();
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Deal Pipeline</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.viewToggle}
            onPress={() => setViewMode(viewMode === 'kanban' ? 'list' : 'kanban')}
          >
            <Ionicons
              name={viewMode === 'kanban' ? 'list' : 'grid'}
              size={20}
              color="#007AFF"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/deals/new')}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Summary Stats */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow}>
        <StatCard
          label="Total Value"
          value={`$${deals.reduce((sum, d) => sum + (d.estimated_value || 0), 0).toLocaleString()}`}
          icon="cash"
          color="#34C759"
        />
        <StatCard
          label="Active Deals"
          value={deals.length}
          icon="trending-up"
          color="#007AFF"
        />
        <StatCard
          label="Win Rate"
          value={`${calculateWinRate(deals)}%`}
          icon="trophy"
          color="#FF9500"
        />
        <StatCard
          label="Avg Deal Size"
          value={`$${(deals.reduce((sum, d) => sum + (d.estimated_value || 0), 0) / deals.length).toLocaleString()}`}
          icon="stats-chart"
          color="#5856D6"
        />
      </ScrollView>

      {/* Kanban Board */}
      {viewMode === 'kanban' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.kanbanContainer}
        >
          {stages.map(stage => (
            <View key={stage.key} style={styles.stageColumn}>
              {/* Stage Header */}
              <View style={[styles.stageHeader, { backgroundColor: stage.color }]}>
                <Text style={styles.stageTitle}>{stage.label}</Text>
                <View style={styles.stageBadge}>
                  <Text style={styles.stageBadgeText}>
                    {getDealsByStage(stage.key).length}
                  </Text>
                </View>
              </View>

              {/* Stage Value */}
              <View style={styles.stageValue}>
                <Text style={styles.stageValueText}>
                  ${getTotalValue(stage.key).toLocaleString()}
                </Text>
              </View>

              {/* Deal Cards */}
              <ScrollView style={styles.dealsList} showsVerticalScrollIndicator={false}>
                {getDealsByStage(stage.key).map(deal => (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    onPress={() => setSelectedDeal(deal)}
                    onMove={(newStage) => moveDeal(deal.id, newStage)}
                  />
                ))}

                {/* Add placeholder */}
                {getDealsByStage(stage.key).length === 0 && (
                  <View style={styles.emptyColumn}>
                    <Text style={styles.emptyColumnText}>No deals</Text>
                  </View>
                )}
              </ScrollView>
            </View>
          ))}
        </ScrollView>
      ) : (
        /* List View */
        <FlatList
          data={deals}
          renderItem={({ item }) => <DealListRow deal={item} onPress={() => setSelectedDeal(item)} />}
          keyExtractor={item => item.id}
        />
      )}

      {/* Deal Detail Modal */}
      <Modal
        visible={selectedDeal !== null}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        {selectedDeal && (
          <DealDetailScreen
            deal={selectedDeal}
            onClose={() => setSelectedDeal(null)}
            onUpdate={loadDeals}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}
```

#### Deal Card Component

```javascript
function DealCard({ deal, onPress, onMove }) {
  return (
    <TouchableOpacity
      style={styles.dealCard}
      onPress={onPress}
      onLongPress={() => {
        // Show stage picker
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options: ['Cancel', 'Move to...'],
            cancelButtonIndex: 0,
          },
          buttonIndex => {
            if (buttonIndex === 1) {
              // Show stage picker
            }
          }
        );
      }}
    >
      {/* Supplier info */}
      <View style={styles.dealHeader}>
        {deal.supplier?.logo_url ? (
          <Image source={{ uri: deal.supplier.logo_url }} style={styles.supplierLogo} />
        ) : (
          <View style={styles.supplierLogoPlaceholder}>
            <Text style={styles.supplierInitial}>{deal.supplier?.name?.[0]}</Text>
          </View>
        )}
        <View style={styles.dealHeaderText}>
          <Text style={styles.supplierName} numberOfLines={1}>
            {deal.supplier?.name}
          </Text>
          <Text style={styles.supplierCity}>{deal.supplier?.city}</Text>
        </View>
      </View>

      {/* Deal title */}
      <Text style={styles.dealTitle} numberOfLines={2}>
        {deal.title}
      </Text>

      {/* Deal value */}
      {deal.estimated_value && (
        <View style={styles.dealValue}>
          <Ionicons name="cash-outline" size={14} color="#34C759" />
          <Text style={styles.dealValueText}>
            ${deal.estimated_value.toLocaleString()}
          </Text>
        </View>
      )}

      {/* Probability bar */}
      {deal.probability && (
        <View style={styles.probabilityContainer}>
          <View style={styles.probabilityBar}>
            <View
              style={[
                styles.probabilityFill,
                {
                  width: `${deal.probability}%`,
                  backgroundColor: getProbabilityColor(deal.probability),
                },
              ]}
            />
          </View>
          <Text style={styles.probabilityText}>{deal.probability}%</Text>
        </View>
      )}

      {/* Expected close date */}
      {deal.expected_close_date && (
        <View style={styles.dealDate}>
          <Ionicons name="calendar-outline" size={12} color="#8E8E93" />
          <Text style={styles.dealDateText}>
            {isOverdue(deal.expected_close_date) ? 'Overdue: ' : ''}
            {formatDate(deal.expected_close_date)}
          </Text>
        </View>
      )}

      {/* Project tag */}
      {deal.project && (
        <View style={styles.projectTag}>
          <Ionicons name="folder-outline" size={12} color="#007AFF" />
          <Text style={styles.projectTagText} numberOfLines={1}>
            {deal.project.name}
          </Text>
        </View>
      )}

      {/* Quote count */}
      {deal.quotes?.count > 0 && (
        <View style={styles.quotesBadge}>
          <Ionicons name="document-text" size={12} color="#FF9500" />
          <Text style={styles.quotesBadgeText}>{deal.quotes.count} quotes</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function getProbabilityColor(probability) {
  if (probability >= 75) return '#34C759';
  if (probability >= 50) return '#FF9500';
  return '#FF3B30';
}
```

### Key Features

✅ **Visual kanban board** - Drag-and-drop interface (web) or tap-to-move (mobile)
✅ **Stage tracking** - 9 stages from inquiry to delivery
✅ **Value tracking** - See total deal value per stage
✅ **Probability scoring** - Estimate likelihood of closing
✅ **Quote management** - Attach multiple quotes per deal
✅ **Project linking** - Connect deals to specific projects
✅ **Win/Loss tracking** - Analyze why deals succeed or fail

---

## ✅ Feature 3: Task Management

### Purpose
Never miss a follow-up, deadline, or important action item.

### Task Properties

- **Title** - Short description
- **Description** - Detailed notes
- **Priority** - Low, Medium, High, Urgent
- **Status** - Pending, In Progress, Completed, Cancelled
- **Due Date** - When task needs to be done
- **Assigned To** - Which team member
- **Linked To** - Supplier, Project, or Deal

### Database Schema

Referenced in [Migration Plan](./migration-plan.md) - Tasks table

### UI Components

#### Task Dashboard

```javascript
// app/tasks/index.js

export default function TasksScreen() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('pending');
  const { profile } = useAuth();

  async function loadTasks() {
    const { data } = await supabase
      .from('tasks')
      .select(`
        *,
        supplier:suppliers(name),
        project:projects(name),
        deal:deals(title),
        assigned_user:profiles!assigned_to(full_name)
      `)
      .eq('assigned_to', profile.id)
      .order('due_date');

    setTasks(data);
  }

  const overdueCount = tasks.filter(
    t => t.status === 'pending' && new Date(t.due_date) < new Date()
  ).length;

  const todayCount = tasks.filter(
    t => t.status === 'pending' && isToday(new Date(t.due_date))
  ).length;

  const upcomingCount = tasks.filter(
    t => t.status === 'pending' && isFuture(new Date(t.due_date))
  ).length;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Tasks</Text>

      {/* Quick stats */}
      <View style={styles.statsRow}>
        <TaskStatCard
          label="Overdue"
          count={overdueCount}
          color="#FF3B30"
          icon="alert-circle"
        />
        <TaskStatCard
          label="Today"
          count={todayCount}
          color="#FF9500"
          icon="today"
        />
        <TaskStatCard
          label="Upcoming"
          count={upcomingCount}
          color="#007AFF"
          icon="calendar"
        />
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        <FilterChip
          label="Pending"
          count={tasks.filter(t => t.status === 'pending').length}
          active={filter === 'pending'}
          onPress={() => setFilter('pending')}
        />
        <FilterChip
          label="Today"
          count={todayCount}
          active={filter === 'today'}
          onPress={() => setFilter('today')}
          color="#007AFF"
        />
        <FilterChip
          label="Overdue"
          count={overdueCount}
          active={filter === 'overdue'}
          onPress={() => setFilter('overdue')}
          color="#FF3B30"
        />
        <FilterChip
          label="Completed"
          count={tasks.filter(t => t.status === 'completed').length}
          active={filter === 'completed'}
          onPress={() => setFilter('completed')}
          color="#34C759"
        />
      </ScrollView>

      {/* Task list */}
      <FlatList
        data={getFilteredTasks(tasks, filter)}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onToggle={() => toggleTaskStatus(item)}
            onPress={() => router.push(`/tasks/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="checkmark-done-circle"
            title={filter === 'completed' ? 'No completed tasks' : 'No tasks'}
            subtitle={
              filter === 'completed'
                ? 'Complete some tasks to see them here'
                : "You're all caught up!"
            }
          />
        }
      />

      {/* FAB */}
      <FAB icon="add" onPress={() => router.push('/tasks/new')} />
    </SafeAreaView>
  );
}

function getFilteredTasks(tasks, filter) {
  const now = new Date();

  switch (filter) {
    case 'pending':
      return tasks.filter(t => t.status === 'pending');
    case 'today':
      return tasks.filter(t => t.status === 'pending' && isToday(new Date(t.due_date)));
    case 'overdue':
      return tasks.filter(t => t.status === 'pending' && new Date(t.due_date) < now);
    case 'completed':
      return tasks.filter(t => t.status === 'completed');
    default:
      return tasks;
  }
}

async function toggleTaskStatus(task) {
  const newStatus = task.status === 'completed' ? 'pending' : 'completed';
  const completed_at = newStatus === 'completed' ? new Date().toISOString() : null;

  await supabase
    .from('tasks')
    .update({ status: newStatus, completed_at })
    .eq('id', task.id);
}
```

#### Task Item Component

```javascript
function TaskItem({ task, onToggle, onPress }) {
  const getPriorityColor = (priority) => {
    const colors = {
      urgent: '#FF3B30',
      high: '#FF9500',
      medium: '#007AFF',
      low: '#8E8E93',
    };
    return colors[priority] || '#8E8E93';
  };

  const isOverdue = task.status === 'pending' && new Date(task.due_date) < new Date();

  return (
    <View style={[styles.taskItem, isOverdue && styles.taskItemOverdue]}>
      {/* Checkbox */}
      <TouchableOpacity
        style={styles.checkbox}
        onPress={onToggle}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        {task.status === 'completed' ? (
          <Ionicons name="checkmark-circle" size={24} color="#34C759" />
        ) : (
          <Ionicons name="ellipse-outline" size={24} color="#C7C7CC" />
        )}
      </TouchableOpacity>

      {/* Task content */}
      <TouchableOpacity style={styles.taskContent} onPress={onPress}>
        <View style={styles.taskHeader}>
          <Text
            style={[
              styles.taskTitle,
              task.status === 'completed' && styles.taskTitleCompleted,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          {/* Priority badge */}
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: getPriorityColor(task.priority) + '20' },
            ]}
          >
            <Text style={[styles.priorityText, { color: getPriorityColor(task.priority) }]}>
              {task.priority}
            </Text>
          </View>
        </View>

        {/* Meta info */}
        <View style={styles.taskMeta}>
          {/* Due date */}
          {task.due_date && (
            <View style={styles.taskMetaItem}>
              <Ionicons
                name="calendar-outline"
                size={12}
                color={isOverdue ? '#FF3B30' : '#8E8E93'}
              />
              <Text style={[styles.taskMetaText, isOverdue && styles.taskMetaTextOverdue]}>
                {isOverdue ? 'Overdue: ' : ''}
                {formatDate(task.due_date)}
              </Text>
            </View>
          )}

          {/* Linked to */}
          {task.supplier && (
            <View style={styles.taskMetaItem}>
              <Ionicons name="business-outline" size={12} color="#8E8E93" />
              <Text style={styles.taskMetaText} numberOfLines={1}>
                {task.supplier.name}
              </Text>
            </View>
          )}

          {task.project && (
            <View style={styles.taskMetaItem}>
              <Ionicons name="folder-outline" size={12} color="#8E8E93" />
              <Text style={styles.taskMetaText} numberOfLines={1}>
                {task.project.name}
              </Text>
            </View>
          )}

          {task.deal && (
            <View style={styles.taskMetaItem}>
              <Ionicons name="trending-up-outline" size={12} color="#8E8E93" />
              <Text style={styles.taskMetaText} numberOfLines={1}>
                {task.deal.title}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}
```

### Key Features

✅ **Priority levels** - Low, Medium, High, Urgent
✅ **Due dates** - Never miss a deadline
✅ **Overdue tracking** - Visual indicators for late tasks
✅ **Quick actions** - Swipe to complete or delete
✅ **Context linking** - Associate tasks with suppliers, projects, deals
✅ **Reminders** - Push notifications (future)
✅ **Assignment** - Delegate tasks to team members

---

## 💬 Feature 4: Communication Hub

### Purpose
Centralize internal team communication and supplier correspondence.

### Components

1. **Internal Notes** - Team-only discussions
2. **@Mentions** - Notify specific team members
3. **Email Templates** - Standardized communications
4. **Communication Log** - Audit trail of all correspondence

### Database Schema

Referenced in [Migration Plan](./migration-plan.md) - Notes & Email Templates tables

### UI Components

#### Notes Interface

```javascript
// app/supplier/[id]/notes.js

export default function SupplierNotesScreen({ supplierId }) {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [mentionSuggestions, setMentionSuggestions] = useState([]);
  const { profile } = useAuth();

  async function loadNotes() {
    const { data } = await supabase
      .from('notes')
      .select(`
        *,
        author:profiles!author_id(full_name, avatar_url, role)
      `)
      .eq('supplier_id', supplierId)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });

    setNotes(data);
  }

  async function addNote() {
    const mentions = extractMentions(newNote); // Extract @username mentions

    const { error } = await supabase.from('notes').insert({
      content: newNote,
      supplier_id: supplierId,
      author_id: profile.id,
      mentions: mentions,
    });

    if (!error) {
      // Send notifications to mentioned users
      mentions.forEach(async userId => {
        await supabase.from('notifications').insert({
          user_id: userId,
          type: 'mention',
          title: `${profile.full_name} mentioned you`,
          body: newNote.substring(0, 100),
          link: `/supplier/${supplierId}/notes`,
        });
      });

      setNewNote('');
      loadNotes();
    }
  }

  function handleTextChange(text) {
    setNewNote(text);

    // Check for @ mentions
    const lastWord = text.split(' ').pop();
    if (lastWord.startsWith('@') && lastWord.length > 1) {
      searchUsers(lastWord.substring(1));
    } else {
      setMentionSuggestions([]);
    }
  }

  async function searchUsers(query) {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name')
      .ilike('full_name', `%${query}%`)
      .limit(5);

    setMentionSuggestions(data);
  }

  async function togglePin(noteId, currentPinned) {
    await supabase
      .from('notes')
      .update({ is_pinned: !currentPinned })
      .eq('id', noteId);

    loadNotes();
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Team Notes</Text>

      {/* Pinned notes */}
      {notes.filter(n => n.is_pinned).map(note => (
        <NoteCard key={note.id} note={note} isPinned onTogglePin={togglePin} />
      ))}

      {/* Regular notes */}
      <FlatList
        data={notes.filter(n => !n.is_pinned)}
        renderItem={({ item }) => (
          <NoteCard note={item} onTogglePin={togglePin} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="chatbubble-ellipses-outline"
            title="No notes yet"
            subtitle="Add a note to start team discussion"
          />
        }
      />

      {/* Mention suggestions */}
      {mentionSuggestions.length > 0 && (
        <View style={styles.suggestions}>
          {mentionSuggestions.map(user => (
            <TouchableOpacity
              key={user.id}
              style={styles.suggestionItem}
              onPress={() => {
                const words = newNote.split(' ');
                words[words.length - 1] = `@${user.full_name} `;
                setNewNote(words.join(' '));
                setMentionSuggestions([]);
              }}
            >
              <Text style={styles.suggestionText}>{user.full_name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add a note... (use @name to mention)"
          value={newNote}
          onChangeText={handleTextChange}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[styles.sendButton, !newNote.trim() && styles.sendButtonDisabled]}
          onPress={addNote}
          disabled={!newNote.trim()}
        >
          <Ionicons name="send" size={20} color={newNote.trim() ? '#007AFF' : '#C7C7CC'} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function NoteCard({ note, isPinned, onTogglePin }) {
  return (
    <View style={[styles.noteCard, isPinned && styles.noteCardPinned]}>
      {isPinned && (
        <View style={styles.pinnedBadge}>
          <Ionicons name="pin" size={14} color="#FF9500" />
          <Text style={styles.pinnedText}>Pinned</Text>
        </View>
      )}

      {/* Author */}
      <View style={styles.noteHeader}>
        {note.author?.avatar_url ? (
          <Image source={{ uri: note.author.avatar_url }} style={styles.authorAvatar} />
        ) : (
          <View style={styles.authorAvatarPlaceholder}>
            <Text style={styles.authorInitial}>{note.author?.full_name?.[0]}</Text>
          </View>
        )}
        <View style={styles.noteHeaderText}>
          <Text style={styles.authorName}>{note.author?.full_name}</Text>
          <Text style={styles.noteTime}>{formatRelativeTime(note.created_at)}</Text>
        </View>

        {/* Pin toggle */}
        <TouchableOpacity
          onPress={() => onTogglePin(note.id, isPinned)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={isPinned ? 'pin' : 'pin-outline'}
            size={18}
            color={isPinned ? '#FF9500' : '#8E8E93'}
          />
        </TouchableOpacity>
      </View>

      {/* Content with @mentions highlighted */}
      <Text style={styles.noteContent}>
        <MentionText text={note.content} />
      </Text>
    </View>
  );
}

function MentionText({ text }) {
  const parts = text.split(/(@\w+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('@')) {
      return (
        <Text key={index} style={styles.mention}>
          {part}
        </Text>
      );
    }
    return part;
  });
}

function extractMentions(text) {
  const mentionRegex = /@(\w+)/g;
  const matches = [...text.matchAll(mentionRegex)];
  return matches.map(match => match[1]); // Extract usernames
}
```

### Key Features

✅ **@Mentions** - Tag team members for notifications
✅ **Pinned notes** - Keep important info at the top
✅ **Real-time updates** - See new notes instantly
✅ **Private to team** - Suppliers cannot see notes
✅ **Audit trail** - Full history of internal discussions
✅ **Rich text** - Format notes with markdown (future)

---

## 📈 Feature 5: Analytics Dashboard

### Purpose
Visual insights into supplier performance, spending patterns, and deal metrics.

### Key Metrics (KPIs)

1. **Total Suppliers** - Count with trend
2. **Active Deals** - Current pipeline count
3. **Monthly Spending** - Budget tracking
4. **Win Rate** - Deal success percentage
5. **Average Deal Size** - Revenue per deal
6. **Top Suppliers** - By spending or rating

### Charts

1. **Spending Trend** - Line chart (monthly)
2. **Suppliers by Category** - Pie chart
3. **Deal Funnel** - Conversion rates per stage
4. **Rating Distribution** - Bar chart
5. **Activity Timeline** - Heatmap (future)

### UI Components

```javascript
// app/dashboard/index.js

import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';

export default function DashboardScreen() {
  const [stats, setStats] = useState(null);
  const [timeRange, setTimeRange] = useState('month'); // week, month, quarter, year
  const [loading, setLoading] = useState(true);

  async function loadDashboardData() {
    setLoading(true);

    // Run multiple queries in parallel
    const [
      suppliersData,
      dealsData,
      projectsData,
      spendingData,
      activitiesData,
    ] = await Promise.all([
      getSupplierStats(),
      getDealStats(),
      getProjectStats(),
      getSpendingTrends(timeRange),
      getActivityStats(timeRange),
    ]);

    setStats({
      suppliers: suppliersData,
      deals: dealsData,
      projects: projectsData,
      spending: spendingData,
      activities: activitiesData,
    });

    setLoading(false);
  }

  useEffect(() => {
    loadDashboardData();
  }, [timeRange]);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>

      {/* Time range selector */}
      <View style={styles.timeRangeSelector}>
        {['Week', 'Month', 'Quarter', 'Year'].map(range => (
          <TouchableOpacity
            key={range}
            style={[
              styles.timeRangeButton,
              timeRange === range.toLowerCase() && styles.timeRangeButtonActive,
            ]}
            onPress={() => setTimeRange(range.toLowerCase())}
          >
            <Text
              style={[
                styles.timeRangeText,
                timeRange === range.toLowerCase() && styles.timeRangeTextActive,
              ]}
            >
              {range}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* KPI Cards */}
      <View style={styles.kpiGrid}>
        <KPICard
          title="Total Suppliers"
          value={stats.suppliers.total}
          change={+12}
          trend="up"
          icon="business"
          color="#007AFF"
        />
        <KPICard
          title="Active Deals"
          value={stats.deals.active}
          subtitle={`$${stats.deals.totalValue.toLocaleString()}`}
          icon="trending-up"
          color="#34C759"
        />
        <KPICard
          title="Projects"
          value={stats.projects.total}
          subtitle={`${stats.projects.active} active`}
          icon="folder-open"
          color="#5856D6"
        />
        <KPICard
          title="Monthly Spend"
          value={`$${stats.spending.thisMonth.toLocaleString()}`}
          change={-8}
          trend="down"
          icon="cash"
          color="#FF9500"
        />
      </View>

      {/* Spending Trend Chart */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>Spending Trend</Text>
          <TouchableOpacity>
            <Ionicons name="information-circle-outline" size={20} color="#8E8E93" />
          </TouchableOpacity>
        </View>
        <LineChart
          data={{
            labels: stats.spending.labels,
            datasets: [{ data: stats.spending.values }],
          }}
          width={Dimensions.get('window').width - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </View>

      {/* Suppliers by Category */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Suppliers by Category</Text>
        <PieChart
          data={stats.suppliers.byCategory}
          width={Dimensions.get('window').width - 40}
          height={200}
          chartConfig={chartConfig}
          accessor="count"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
      </View>

      {/* Deal Conversion Funnel */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Deal Conversion Funnel</Text>
        <FunnelChart data={stats.deals.funnel} />
      </View>

      {/* Top Suppliers */}
      <View style={styles.listCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>Top Suppliers</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {stats.suppliers.topBySpend.slice(0, 5).map((supplier, index) => (
          <TopSupplierRow key={supplier.id} supplier={supplier} rank={index + 1} />
        ))}
      </View>

      {/* Activity Heatmap */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Activity This {timeRange}</Text>
        <ActivityHeatmap data={stats.activities.heatmap} />
      </View>

      {/* Recent Activities Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Recent Activity</Text>
        <View style={styles.summaryGrid}>
          <SummaryItem icon="call" label="Calls" count={stats.activities.calls} />
          <SummaryItem icon="mail" label="Emails" count={stats.activities.emails} />
          <SummaryItem icon="people" label="Meetings" count={stats.activities.meetings} />
          <SummaryItem icon="cart" label="Orders" count={stats.activities.orders} />
        </View>
      </View>
    </ScrollView>
  );
}

// Chart configuration
const chartConfig = {
  backgroundColor: '#fff',
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '6',
    strokeWidth: '2',
    stroke: '#007AFF',
  },
};

function KPICard({ title, value, change, trend, icon, color, subtitle }) {
  return (
    <View style={[styles.kpiCard, { borderLeftColor: color }]}>
      <View style={styles.kpiHeader}>
        <Ionicons name={icon} size={20} color={color} />
        {change && (
          <View style={[styles.changeBadge, trend === 'up' ? styles.changeUp : styles.changeDown]}>
            <Ionicons
              name={trend === 'up' ? 'trending-up' : 'trending-down'}
              size={12}
              color={trend === 'up' ? '#34C759' : '#FF3B30'}
            />
            <Text style={[styles.changeText, trend === 'up' ? styles.changeTextUp : styles.changeTextDown]}>
              {Math.abs(change)}%
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiTitle}>{title}</Text>
      {subtitle && <Text style={styles.kpiSubtitle}>{subtitle}</Text>}
    </View>
  );
}

function TopSupplierRow({ supplier, rank }) {
  return (
    <View style={styles.topSupplierRow}>
      <View style={styles.rankBadge}>
        <Text style={styles.rankText}>{rank}</Text>
      </View>
      {supplier.logo_url ? (
        <Image source={{ uri: supplier.logo_url }} style={styles.topSupplierLogo} />
      ) : (
        <View style={styles.topSupplierLogoPlaceholder}>
          <Text style={styles.topSupplierInitial}>{supplier.name[0]}</Text>
        </View>
      )}
      <View style={styles.topSupplierInfo}>
        <Text style={styles.topSupplierName} numberOfLines={1}>
          {supplier.name}
        </Text>
        <Text style={styles.topSupplierCategory}>{supplier.category}</Text>
      </View>
      <View style={styles.topSupplierStats}>
        <Text style={styles.topSupplierSpend}>${supplier.total_spend.toLocaleString()}</Text>
        {supplier.owner_rating && (
          <View style={styles.topSupplierRating}>
            <Ionicons name="star" size={12} color="#FF9500" />
            <Text style={styles.topSupplierRatingText}>{supplier.owner_rating.toFixed(1)}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// Helper functions for data aggregation
async function getSupplierStats() {
  const { data: suppliers, count: total } = await supabase
    .from('suppliers')
    .select('*, category:categories(name)', { count: 'exact' });

  // Group by category
  const byCategory = suppliers.reduce((acc, s) => {
    const cat = s.category?.name || 'Uncategorized';
    const existing = acc.find(c => c.name === cat);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ name: cat, count: 1, color: getCategoryColor(cat) });
    }
    return acc;
  }, []);

  // Top suppliers by spending (calculated from BOM items)
  const { data: topBySpend } = await supabase
    .from('suppliers')
    .select(`
      *,
      category:categories(name),
      bom_items:project_bom_items(total_price)
    `)
    .order('total_spend', { ascending: false })
    .limit(10);

  return {
    total,
    byCategory,
    topBySpend: topBySpend.map(s => ({
      ...s,
      total_spend: s.bom_items.reduce((sum, item) => sum + (item.total_price || 0), 0),
    })),
  };
}

async function getDealStats() {
  const { data: deals, count: active } = await supabase
    .from('deals')
    .select('*', { count: 'exact' })
    .not('stage', 'in', '(completed,lost)');

  const totalValue = deals.reduce((sum, d) => sum + (d.estimated_value || 0), 0);

  // Funnel data
  const stages = [
    'inquiry',
    'quote_requested',
    'quote_received',
    'negotiating',
    'po_sent',
    'confirmed',
  ];

  const funnel = stages.map(stage => ({
    stage,
    count: deals.filter(d => d.stage === stage).length,
  }));

  return {
    active,
    totalValue,
    funnel,
  };
}

async function getProjectStats() {
  const { count: total } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true });

  const { count: active } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .not('status', 'in', '(completed,on_hold)');

  return { total, active };
}

async function getSpendingTrends(timeRange) {
  // Aggregate BOM item costs by month
  const { data } = await supabase
    .from('project_bom_items')
    .select('total_price, created_at');

  // Group by month
  const monthly = {};
  data.forEach(item => {
    const month = new Date(item.created_at).toLocaleString('default', { month: 'short' });
    monthly[month] = (monthly[month] || 0) + (item.total_price || 0);
  });

  return {
    labels: Object.keys(monthly),
    values: Object.values(monthly),
    thisMonth: Object.values(monthly).pop(),
  };
}

async function getActivityStats(timeRange) {
  const { data } = await supabase
    .from('activities')
    .select('activity_type, created_at');

  const counts = {
    calls: data.filter(a => a.activity_type === 'call').length,
    emails: data.filter(a => a.activity_type === 'email').length,
    meetings: data.filter(a => a.activity_type === 'meeting').length,
    orders: data.filter(a => a.activity_type === 'order_placed').length,
  };

  // Heatmap data (activity count by day)
  const heatmap = {}; // TODO: Implement

  return { ...counts, heatmap };
}
```

### Key Features

✅ **Real-time KPIs** - Live metrics at a glance
✅ **Interactive charts** - Tap for details
✅ **Time range filters** - Week, Month, Quarter, Year
✅ **Export data** - CSV/PDF reports (future)
✅ **Custom dashboards** - Save preferred views (future)
✅ **Predictive analytics** - Forecast spending (future)

---

## 🚀 Implementation Priority

For **MVP (6 weeks)**, implement in this order:

1. ✅ **Activity Tracking** (Week 1) - Foundation for all interactions
2. ✅ **Task Management** (Week 2) - Critical for follow-ups
3. ✅ **Deal Pipeline** (Week 3-4) - Core CRM feature
4. ⏱️ **Notes (Basic)** (Week 5) - Essential collaboration
5. ⏱️ **Dashboard (KPIs only)** (Week 6) - Basic analytics

**Post-MVP additions:**
- Full analytics with charts
- Email templates
- Advanced filters
- Notifications system
- Export functionality

---

**Next:** See [UI Enhancements](./ui-enhancements.md) for design system details.
