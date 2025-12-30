import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useProjects } from '../hooks/useProjects';
import { useTheme } from '../hooks/useTheme';
import { SkeletonCard } from '../components/Skeleton';
import { AnimatedListItem } from '../components/AnimatedView';
import { AnimatedCard } from '../components/AnimatedButton';

const STATUS_COLORS = {
  planning: '#007AFF',
  design: '#5856D6',
  procurement: '#FF9500',
  construction: '#FFB800',
  completed: '#34C759',
  on_hold: '#8E8E93',
};

const STATUS_LABELS = {
  planning: 'Planning',
  design: 'Design',
  procurement: 'Procurement',
  construction: 'Construction',
  completed: 'Completed',
  on_hold: 'On Hold',
};

// Loading skeleton for projects list
function LoadingSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.listContent, { backgroundColor: colors.background }]}>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <SkeletonCard key={i} height={160} />
      ))}
    </View>
  );
}

export default function ProjectsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { projects, loading, createProject } = useProjects();
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    location: '',
    budget: '',
    status: 'planning',
  });

  const handleProjectPress = (project) => {
    router.push(`/project/${project.id}`);
  };

  const handleAddProject = async () => {
    if (!newProject.name.trim()) {
      Alert.alert('Error', 'Project name is required');
      return;
    }

    const projectData = {
      name: newProject.name.trim(),
      description: newProject.description.trim() || null,
      location: newProject.location.trim() || null,
      budget: newProject.budget ? parseFloat(newProject.budget) : null,
      status: newProject.status,
    };

    const result = await createProject(projectData);
    if (result.success) {
      setShowAddModal(false);
      setNewProject({ name: '', description: '', location: '', budget: '', status: 'planning' });
      Alert.alert('Success', 'Project created successfully');
    } else {
      Alert.alert('Error', 'Failed to create project');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const renderProject = ({ item, index }) => (
    <AnimatedListItem index={index} staggerDelay={50}>
      <AnimatedCard onPress={() => handleProjectPress(item)}>
        <View style={styles.projectCard}>
          <View style={styles.projectHeader}>
            <Text style={[styles.projectName, { color: colors.text }]} numberOfLines={2}>
              {item.name}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
              <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>
                {STATUS_LABELS[item.status]}
              </Text>
            </View>
          </View>
          {item.location && (
            <View style={styles.projectMeta}>
              <Ionicons name="location-outline" size={14} color={colors.icon} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.location}</Text>
            </View>
          )}
          {item.budget && (
            <View style={styles.projectMeta}>
              <Ionicons name="cash-outline" size={14} color={colors.icon} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>${item.budget.toLocaleString()}</Text>
            </View>
          )}
          <View style={[styles.projectFooter, { borderTopColor: colors.border }]}>
            <Text style={[styles.dateText, { color: colors.textTertiary }]}>
              Created {new Date(item.created_at).toLocaleDateString()}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.icon} />
          </View>
        </View>
      </AnimatedCard>
    </AnimatedListItem>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Projects</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <LoadingSkeleton />
      ) : projects.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={64} color={colors.icon} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No projects yet</Text>
          <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>Tap + to create your first project</Text>
        </View>
      ) : (
        <FlatList
          data={projects}
          renderItem={renderProject}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              title="Pull to refresh"
              titleColor={colors.textSecondary}
            />
          }
        />
      )}

      {/* Add Project Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Project</Text>
            <TouchableOpacity onPress={handleAddProject}>
              <Text style={styles.modalSave}>Create</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Project Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Residential Complex A"
              value={newProject.name}
              onChangeText={(text) => setNewProject({ ...newProject, name: text })}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Project details..."
              value={newProject.description}
              onChangeText={(text) => setNewProject({ ...newProject, description: text })}
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Mumbai, India"
              value={newProject.location}
              onChangeText={(text) => setNewProject({ ...newProject, location: text })}
            />

            <Text style={styles.label}>Budget</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 5000000"
              value={newProject.budget}
              onChangeText={(text) => setNewProject({ ...newProject, budget: text })}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Status</Text>
            <View style={styles.statusOptions}>
              {Object.keys(STATUS_LABELS).map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    newProject.status === status && styles.statusOptionActive,
                    { borderColor: STATUS_COLORS[status] },
                  ]}
                  onPress={() => setNewProject({ ...newProject, status })}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      newProject.status === status && { color: STATUS_COLORS[status] },
                    ]}
                  >
                    {STATUS_LABELS[status]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 20,
  },
  projectCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  projectName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  projectMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  statusOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 2,
  },
  statusOptionActive: {
    backgroundColor: '#f8f9fa',
  },
  statusOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
});
