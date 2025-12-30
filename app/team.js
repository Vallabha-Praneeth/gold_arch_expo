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
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTeam } from '../hooks/useTeam';
import { useAuth, USER_ROLES } from '../hooks/useAuth';
import { UserAvatar, UserAvatarWithName, RoleBadge } from '../components/UserAvatar';

const ROLE_OPTIONS = [
  { value: USER_ROLES.ADMIN, label: 'Administrator', description: 'Full access to all features' },
  { value: USER_ROLES.MANAGER, label: 'Manager', description: 'Manage deals, projects, suppliers' },
  { value: USER_ROLES.PROCUREMENT, label: 'Procurement', description: 'Handle quotes and suppliers' },
  { value: USER_ROLES.VIEWER, label: 'Viewer', description: 'View-only access' },
];

export default function TeamScreen() {
  const router = useRouter();
  const { profile, hasPermission, getRoleDisplayName } = useAuth();
  const {
    members,
    activeMembers,
    loading,
    refreshing,
    refresh,
    inviteMember,
    updateMemberRole,
    removeMember,
    memberCountsByRole,
  } = useTeam();

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState(USER_ROLES.VIEWER);

  const canManageTeam = hasPermission('canManageTeam');

  const handleInvite = async () => {
    if (!inviteEmail.trim()) {
      Alert.alert('Error', 'Please enter an email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(inviteEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    const result = await inviteMember(inviteEmail, inviteRole);
    if (result.success) {
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole(USER_ROLES.VIEWER);
    }
  };

  const handleChangeRole = async (newRole) => {
    if (!selectedMember) return;

    const result = await updateMemberRole(selectedMember.id, newRole);
    if (result.success) {
      setShowRoleModal(false);
      setSelectedMember(null);
    }
  };

  const handleRemoveMember = (member) => {
    if (member.id === profile?.id) {
      Alert.alert('Cannot Remove', 'You cannot remove yourself from the team');
      return;
    }

    if (member.role === USER_ROLES.OWNER) {
      Alert.alert('Cannot Remove', 'The owner cannot be removed');
      return;
    }

    Alert.alert(
      'Remove Team Member',
      `Are you sure you want to remove ${member.full_name || member.email} from the team?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeMember(member.id),
        },
      ]
    );
  };

  const renderMember = ({ item }) => {
    const isCurrentUser = item.id === profile?.id;

    return (
      <TouchableOpacity
        style={styles.memberCard}
        onPress={() => {
          if (canManageTeam && item.role !== USER_ROLES.OWNER) {
            setSelectedMember(item);
            setShowRoleModal(true);
          }
        }}
        disabled={!canManageTeam || item.role === USER_ROLES.OWNER}
      >
        <UserAvatar user={item} size={48} />
        <View style={styles.memberInfo}>
          <View style={styles.memberNameRow}>
            <Text style={styles.memberName}>
              {item.full_name || item.email?.split('@')[0]}
            </Text>
            {isCurrentUser && (
              <View style={styles.youBadge}>
                <Text style={styles.youBadgeText}>You</Text>
              </View>
            )}
          </View>
          <Text style={styles.memberEmail}>{item.email}</Text>
          <RoleBadge role={item.role} size="small" />
        </View>
        {canManageTeam && item.role !== USER_ROLES.OWNER && (
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => {
              Alert.alert(
                item.full_name || item.email,
                'What would you like to do?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Change Role',
                    onPress: () => {
                      setSelectedMember(item);
                      setShowRoleModal(true);
                    },
                  },
                  {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: () => handleRemoveMember(item),
                  },
                ]
              );
            }}
          >
            <Ionicons name="ellipsis-vertical" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        {canManageTeam && (
          <TouchableOpacity
            style={styles.inviteButton}
            onPress={() => setShowInviteModal(true)}
          >
            <Ionicons name="person-add" size={20} color="#007AFF" />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.title}>Team</Text>
      <Text style={styles.subtitle}>{activeMembers.length} team members</Text>

      {/* Stats */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.statsContainer}
        contentContainerStyle={styles.statsContent}
      >
        {Object.entries(memberCountsByRole).map(([role, count]) => (
          count > 0 && (
            <View key={role} style={styles.statCard}>
              <Text style={styles.statValue}>{count}</Text>
              <Text style={styles.statLabel}>{getRoleDisplayName(role)}s</Text>
            </View>
          )
        ))}
      </ScrollView>

      <FlatList
        data={activeMembers}
        renderItem={renderMember}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#007AFF" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No team members yet</Text>
            {canManageTeam && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => setShowInviteModal(true)}
              >
                <Text style={styles.emptyButtonText}>Invite Team Member</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* Invite Modal */}
      <Modal
        visible={showInviteModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowInviteModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowInviteModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Invite Team Member</Text>
            <TouchableOpacity onPress={handleInvite}>
              <Text style={styles.modalSave}>Invite</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email Address</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#666" />
                <TextInput
                  style={styles.input}
                  placeholder="Enter email address"
                  placeholderTextColor="#999"
                  value={inviteEmail}
                  onChangeText={setInviteEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Role</Text>
              {ROLE_OPTIONS.map((role) => (
                <TouchableOpacity
                  key={role.value}
                  style={[
                    styles.roleOption,
                    inviteRole === role.value && styles.roleOptionSelected,
                  ]}
                  onPress={() => setInviteRole(role.value)}
                >
                  <View style={styles.roleOptionContent}>
                    <Text style={styles.roleOptionLabel}>{role.label}</Text>
                    <Text style={styles.roleOptionDescription}>{role.description}</Text>
                  </View>
                  {inviteRole === role.value && (
                    <Ionicons name="checkmark-circle" size={24} color="#007AFF" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Change Role Modal */}
      <Modal
        visible={showRoleModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRoleModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowRoleModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Change Role</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            {selectedMember && (
              <View style={styles.selectedMemberCard}>
                <UserAvatarWithName user={selectedMember} size={48} />
              </View>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Select Role</Text>
              {ROLE_OPTIONS.map((role) => (
                <TouchableOpacity
                  key={role.value}
                  style={[
                    styles.roleOption,
                    selectedMember?.role === role.value && styles.roleOptionCurrent,
                  ]}
                  onPress={() => handleChangeRole(role.value)}
                >
                  <View style={styles.roleOptionContent}>
                    <Text style={styles.roleOptionLabel}>{role.label}</Text>
                    <Text style={styles.roleOptionDescription}>{role.description}</Text>
                  </View>
                  {selectedMember?.role === role.value && (
                    <View style={styles.currentBadge}>
                      <Text style={styles.currentBadgeText}>Current</Text>
                    </View>
                  )}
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
    paddingTop: 8,
    paddingBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginLeft: -8,
  },
  backText: {
    fontSize: 17,
    color: '#007AFF',
    marginLeft: 2,
  },
  inviteButton: {
    padding: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statsContainer: {
    marginBottom: 16,
  },
  statsContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  statCard: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 10,
    minWidth: 80,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  youBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  youBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  memberEmail: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
    marginBottom: 6,
  },
  menuButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    marginBottom: 20,
  },
  emptyButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  // Modal styles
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
    backgroundColor: '#fff',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  modalCancel: {
    fontSize: 16,
    color: '#007AFF',
    width: 60,
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    width: 60,
    textAlign: 'right',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    paddingHorizontal: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1a1a1a',
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 10,
  },
  roleOptionSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF08',
  },
  roleOptionCurrent: {
    borderColor: '#34C759',
    backgroundColor: '#34C75908',
  },
  roleOptionContent: {
    flex: 1,
  },
  roleOptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  roleOptionDescription: {
    fontSize: 13,
    color: '#666',
  },
  selectedMemberCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  currentBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  currentBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
});
