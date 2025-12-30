import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../hooks/useTasks';
import { useDeals } from '../hooks/useDeals';
import { useProjects } from '../hooks/useProjects';

const PRIORITY_CONFIG = {
  low: { color: '#8E8E93', icon: 'arrow-down' },
  medium: { color: '#007AFF', icon: 'remove' },
  high: { color: '#FF9500', icon: 'arrow-up' },
  urgent: { color: '#DC3545', icon: 'warning' },
};

// Validate date format (YYYY-MM-DD)
const isValidDate = (dateString) => {
  if (!dateString) return true; // Optional field
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;

  const date = new Date(dateString);
  const timestamp = date.getTime();
  if (isNaN(timestamp)) return false;

  return dateString === date.toISOString().split('T')[0];
};

// Validate task form
const validateTaskForm = (task) => {
  const errors = {};

  if (!task.title?.trim()) {
    errors.title = 'Task title is required';
  } else if (task.title.trim().length < 2) {
    errors.title = 'Title must be at least 2 characters';
  } else if (task.title.trim().length > 200) {
    errors.title = 'Title must be less than 200 characters';
  }

  if (task.dueDate && !isValidDate(task.dueDate)) {
    errors.dueDate = 'Please enter a valid date (YYYY-MM-DD)';
  }

  if (task.dueDate) {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Allow past dates but warn about it
    if (dueDate < today) {
      errors.dueDateWarning = 'Note: This date is in the past';
    }
  }

  return {
    isValid: Object.keys(errors).filter(k => !k.includes('Warning')).length === 0,
    errors,
  };
};

export default function TasksScreen() {
  const router = useRouter();
  const { tasks, loading, refreshing, refresh, createTask, completeTask, deleteTask, overdueTasksCount } = useTasks();
  const { deals } = useDeals();
  const { projects } = useProjects();

  const [modalVisible, setModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const [dealPickerVisible, setDealPickerVisible] = useState(false);
  const [projectPickerVisible, setProjectPickerVisible] = useState(false);

  const filteredTasks = filterStatus === 'all'
    ? tasks
    : tasks.filter(t => t.status === filterStatus);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setSelectedDeal(null);
    setSelectedProject(null);
    setFormErrors({});
  };

  const handleCreateTask = async () => {
    if (isSubmitting) return;

    // Validate form
    const validation = validateTaskForm({ title, dueDate });
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    // Check for warnings
    if (validation.errors.dueDateWarning) {
      setFormErrors(prev => ({ ...prev, dueDateWarning: validation.errors.dueDateWarning }));
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const result = await createTask({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        status: 'pending',
        due_date: dueDate || null,
        deal_id: selectedDeal?.id || null,
        project_id: selectedProject?.id || null,
      });

      if (result.success) {
        setModalVisible(false);
        resetForm();
        Alert.alert('Success', 'Task created successfully');
      } else {
        Alert.alert('Error', result.error || 'Failed to create task');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setModalVisible(false);
    resetForm();
  };

  const handleCompleteTask = async (taskId) => {
    const result = await completeTask(taskId);
    if (!result.success) {
      Alert.alert('Error', result.error || 'Failed to complete task');
    }
  };

  const handleDeleteTask = (taskId) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteTask(taskId);
            if (!result.success) {
              Alert.alert('Error', result.error || 'Failed to delete task');
            }
          },
        },
      ]
    );
  };

  const updateFormField = (setter, field) => (value) => {
    setter(value);
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Format date as user types (add dashes automatically)
  const handleDateChange = (text) => {
    // Remove all non-numeric characters
    let cleaned = text.replace(/\D/g, '');

    // Auto-format as YYYY-MM-DD
    if (cleaned.length >= 4) {
      cleaned = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
    }
    if (cleaned.length >= 7) {
      cleaned = cleaned.slice(0, 7) + '-' + cleaned.slice(7);
    }

    // Limit to YYYY-MM-DD (10 characters)
    cleaned = cleaned.slice(0, 10);

    setDueDate(cleaned);
    if (formErrors.dueDate) {
      setFormErrors(prev => ({ ...prev, dueDate: null }));
    }
  };

  const renderTask = ({ item }) => {
    const priorityConfig = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.medium;
    const isOverdue = item.due_date && new Date(item.due_date) < new Date() && item.status !== 'completed';
    const isCompleted = item.status === 'completed';

    return (
      <View style={[styles.taskCard, isCompleted && styles.taskCardCompleted]}>
        <TouchableOpacity
          style={styles.taskCheckbox}
          onPress={() => !isCompleted && handleCompleteTask(item.id)}
          disabled={isCompleted}
        >
          <Ionicons
            name={isCompleted ? "checkmark-circle" : "ellipse-outline"}
            size={24}
            color={isCompleted ? "#34C759" : "#CCC"}
          />
        </TouchableOpacity>

        <View style={styles.taskContent}>
          <View style={styles.taskHeader}>
            <Text style={[styles.taskTitle, isCompleted && styles.taskTitleCompleted]}>
              {item.title}
            </Text>
            <View style={[styles.priorityBadge, { borderColor: priorityConfig.color }]}>
              <Ionicons name={priorityConfig.icon} size={12} color={priorityConfig.color} />
            </View>
          </View>

          {item.description && (
            <Text style={styles.taskDescription} numberOfLines={2}>
              {item.description}
            </Text>
          )}

          <View style={styles.taskMeta}>
            {item.due_date && (
              <View style={[styles.metaItem, isOverdue && styles.metaItemOverdue]}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={isOverdue ? "#DC3545" : "#666"}
                />
                <Text style={[styles.metaText, isOverdue && styles.metaTextOverdue]}>
                  {new Date(item.due_date).toLocaleDateString()}
                </Text>
              </View>
            )}

            {item.deal && (
              <View style={styles.metaItem}>
                <Ionicons name="briefcase-outline" size={14} color="#666" />
                <Text style={styles.metaText}>{item.deal.title}</Text>
              </View>
            )}

            {item.project && (
              <View style={styles.metaItem}>
                <Ionicons name="folder-outline" size={14} color="#666" />
                <Text style={styles.metaText}>{item.project.name}</Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteTask(item.id)}
        >
          <Ionicons name="trash-outline" size={20} color="#DC3545" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Tasks</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>

        {overdueTasksCount > 0 && (
          <View style={styles.overdueAlert}>
            <Ionicons name="alert-circle" size={16} color="#DC3545" />
            <Text style={styles.overdueText}>
              {overdueTasksCount} overdue {overdueTasksCount === 1 ? 'task' : 'tasks'}
            </Text>
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {['all', 'pending', 'in_progress', 'completed'].map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterChip,
                filterStatus === status && styles.filterChipActive
              ]}
              onPress={() => setFilterStatus(status)}
            >
              <Text style={[
                styles.filterChipText,
                filterStatus === status && styles.filterChipTextActive
              ]}>
                {status === 'all' ? 'All' : status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredTasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="checkbox-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No tasks yet</Text>
            <Text style={styles.emptySubtext}>Create your first task</Text>
          </View>
        }
      />

      {/* Create Task Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseModal}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCloseModal} disabled={isSubmitting}>
              <Text style={[styles.modalCancel, isSubmitting && styles.disabledText]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Task</Text>
            <TouchableOpacity onPress={handleCreateTask} disabled={isSubmitting}>
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#007AFF" />
              ) : (
                <Text style={styles.modalSave}>Create</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalForm} keyboardShouldPersistTaps="handled">
            <Text style={styles.formLabel}>Title *</Text>
            <TextInput
              style={[styles.formInput, formErrors.title && styles.inputError]}
              value={title}
              onChangeText={updateFormField(setTitle, 'title')}
              placeholder="Task title..."
              placeholderTextColor="#999"
              editable={!isSubmitting}
              maxLength={200}
            />
            {formErrors.title && (
              <Text style={styles.errorText}>{formErrors.title}</Text>
            )}

            <Text style={styles.formLabel}>Description</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Task details..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              editable={!isSubmitting}
              maxLength={1000}
            />

            <Text style={styles.formLabel}>Priority</Text>
            <View style={styles.priorityRow}>
              {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.priorityChip,
                    priority === key && { backgroundColor: `${config.color}20`, borderColor: config.color }
                  ]}
                  onPress={() => setPriority(key)}
                  disabled={isSubmitting}
                >
                  <Ionicons name={config.icon} size={16} color={config.color} />
                  <Text style={[styles.priorityText, { color: config.color }]}>
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.formLabel}>Due Date</Text>
            <TextInput
              style={[styles.formInput, formErrors.dueDate && styles.inputError]}
              value={dueDate}
              onChangeText={handleDateChange}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              editable={!isSubmitting}
              maxLength={10}
            />
            {formErrors.dueDate && (
              <Text style={styles.errorText}>{formErrors.dueDate}</Text>
            )}
            {formErrors.dueDateWarning && (
              <Text style={styles.warningText}>{formErrors.dueDateWarning}</Text>
            )}

            <Text style={styles.formLabel}>Link to Deal (Optional)</Text>
            <TouchableOpacity
              style={styles.formPicker}
              onPress={() => setDealPickerVisible(true)}
              disabled={isSubmitting}
            >
              <Text style={selectedDeal ? styles.formPickerText : styles.formPickerPlaceholder}>
                {selectedDeal ? selectedDeal.title : 'Select deal...'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#999" />
            </TouchableOpacity>

            <Text style={styles.formLabel}>Link to Project (Optional)</Text>
            <TouchableOpacity
              style={styles.formPicker}
              onPress={() => setProjectPickerVisible(true)}
              disabled={isSubmitting}
            >
              <Text style={selectedProject ? styles.formPickerText : styles.formPickerPlaceholder}>
                {selectedProject ? selectedProject.name : 'Select project...'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#999" />
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Deal Picker */}
      <Modal
        visible={dealPickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setDealPickerVisible(false)}
      >
        <SafeAreaView style={styles.pickerModal}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>Select Deal</Text>
            <TouchableOpacity onPress={() => setDealPickerVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={deals}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => {
                  setSelectedDeal(item);
                  setDealPickerVisible(false);
                }}
              >
                <Text style={styles.pickerItemText}>{item.title}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyPickerContainer}>
                <Text style={styles.emptyPickerText}>No deals available</Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>

      {/* Project Picker */}
      <Modal
        visible={projectPickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setProjectPickerVisible(false)}
      >
        <SafeAreaView style={styles.pickerModal}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>Select Project</Text>
            <TouchableOpacity onPress={() => setProjectPickerVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={projects}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => {
                  setSelectedProject(item);
                  setProjectPickerVisible(false);
                }}
              >
                <Text style={styles.pickerItemText}>{item.name}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyPickerContainer}>
                <Text style={styles.emptyPickerText}>No projects available</Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overdueAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#DC354520',
    borderRadius: 8,
    marginBottom: 12,
  },
  overdueText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#DC3545',
  },
  filterRow: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F8F9FA',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
  },
  taskCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  taskCardCompleted: {
    opacity: 0.6,
  },
  taskCheckbox: {
    marginRight: 12,
    paddingTop: 2,
  },
  taskContent: {
    flex: 1,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
    marginRight: 8,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  priorityBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  taskMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaItemOverdue: {
    backgroundColor: '#DC354520',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#666',
  },
  metaTextOverdue: {
    color: '#DC3545',
    fontWeight: '500',
  },
  deleteButton: {
    padding: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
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
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  modalCancel: {
    fontSize: 16,
    color: '#007AFF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  disabledText: {
    opacity: 0.5,
  },
  modalForm: {
    flex: 1,
    padding: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  inputError: {
    borderColor: '#DC3545',
  },
  errorText: {
    fontSize: 12,
    color: '#DC3545',
    marginTop: 4,
    marginLeft: 4,
  },
  warningText: {
    fontSize: 12,
    color: '#FF9500',
    marginTop: 4,
    marginLeft: 4,
  },
  formTextArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  formPicker: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  formPickerText: {
    fontSize: 16,
    color: '#333',
  },
  formPickerPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  priorityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E9ECEF',
  },
  priorityText: {
    fontSize: 14,
    fontWeight: '500',
  },
  pickerModal: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  pickerItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  pickerItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  emptyPickerContainer: {
    flex: 1,
    padding: 40,
    alignItems: 'center',
  },
  emptyPickerText: {
    fontSize: 16,
    color: '#999',
  },
});
