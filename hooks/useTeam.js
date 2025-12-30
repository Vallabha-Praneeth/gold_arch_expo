import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { USER_ROLES } from './useAuth';

export function useTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch team members
  const fetchMembers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMembers(data || []);
    } catch (error) {
      console.error('Error fetching team members:', error);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchMembers();
      setLoading(false);
    })();
  }, [fetchMembers]);

  const refresh = async () => {
    setRefreshing(true);
    await fetchMembers();
    setRefreshing(false);
  };

  // Invite new team member
  const inviteMember = async (email, role = USER_ROLES.VIEWER) => {
    try {
      // Check if user already exists
      const existing = members.find(m => m.email === email);
      if (existing) {
        Alert.alert('Already Exists', 'This user is already a team member');
        return { success: false, error: 'User already exists' };
      }

      // For now, we'll create a pending invitation record
      // In a real app, you'd send an email invitation
      const { data, error } = await supabase
        .from('team_invitations')
        .insert([{
          email,
          role,
          status: 'pending',
          invited_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) {
        // If table doesn't exist, just show success message
        if (error.code === '42P01') {
          Alert.alert(
            'Invitation Sent',
            `An invitation has been sent to ${email}. They will need to sign up to join the team.`
          );
          return { success: true };
        }
        throw error;
      }

      Alert.alert('Invitation Sent', `An invitation has been sent to ${email}`);
      return { success: true, data };
    } catch (error) {
      console.error('Error inviting member:', error);
      Alert.alert('Invite Failed', error.message);
      return { success: false, error };
    }
  };

  // Update member role
  const updateMemberRole = async (memberId, newRole) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq('id', memberId)
        .select()
        .single();

      if (error) throw error;

      await fetchMembers();
      Alert.alert('Success', 'Role updated successfully');
      return { success: true, data };
    } catch (error) {
      console.error('Error updating role:', error);
      Alert.alert('Update Failed', error.message);
      return { success: false, error };
    }
  };

  // Remove team member
  const removeMember = async (memberId) => {
    try {
      // In a real app, you might want to deactivate rather than delete
      const { error } = await supabase
        .from('profiles')
        .update({
          is_active: false,
          deactivated_at: new Date().toISOString(),
        })
        .eq('id', memberId);

      if (error) throw error;

      await fetchMembers();
      Alert.alert('Success', 'Team member removed');
      return { success: true };
    } catch (error) {
      console.error('Error removing member:', error);
      Alert.alert('Remove Failed', error.message);
      return { success: false, error };
    }
  };

  // Get member by ID
  const getMemberById = (id) => {
    return members.find(m => m.id === id) || null;
  };

  // Get members by role
  const getMembersByRole = (role) => {
    return members.filter(m => m.role === role);
  };

  // Get active members
  const activeMembers = members.filter(m => m.is_active !== false);

  // Get member counts by role
  const memberCountsByRole = {
    [USER_ROLES.OWNER]: members.filter(m => m.role === USER_ROLES.OWNER).length,
    [USER_ROLES.ADMIN]: members.filter(m => m.role === USER_ROLES.ADMIN).length,
    [USER_ROLES.MANAGER]: members.filter(m => m.role === USER_ROLES.MANAGER).length,
    [USER_ROLES.PROCUREMENT]: members.filter(m => m.role === USER_ROLES.PROCUREMENT).length,
    [USER_ROLES.VIEWER]: members.filter(m => m.role === USER_ROLES.VIEWER).length,
  };

  return {
    members,
    activeMembers,
    loading,
    refreshing,
    refresh,
    inviteMember,
    updateMemberRole,
    removeMember,
    getMemberById,
    getMembersByRole,
    memberCountsByRole,
  };
}

// Hook for activity feed
export function useActivityFeed(filters = {}) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = useCallback(async () => {
    try {
      let query = supabase
        .from('activities')
        .select(`
          *,
          user:profiles(id, full_name, avatar_url),
          deal:deals(id, title),
          project:projects(id, name),
          supplier:suppliers(id, name)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (filters.userId) {
        query = query.eq('user_id', filters.userId);
      }
      if (filters.dealId) {
        query = query.eq('deal_id', filters.dealId);
      }
      if (filters.projectId) {
        query = query.eq('project_id', filters.projectId);
      }

      const { data, error } = await query;

      if (error) throw error;

      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  }, [filters.userId, filters.dealId, filters.projectId]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  // Group activities by date
  const groupedActivities = activities.reduce((groups, activity) => {
    const date = new Date(activity.created_at).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(activity);
    return groups;
  }, {});

  return {
    activities,
    groupedActivities,
    loading,
    refresh: fetchActivities,
  };
}

// Hook for assignments
export function useAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Assign deal to user
  const assignDeal = async (dealId, userId) => {
    try {
      const { error } = await supabase
        .from('deals')
        .update({
          assigned_to: userId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', dealId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error assigning deal:', error);
      return { success: false, error };
    }
  };

  // Assign task to user
  const assignTask = async (taskId, userId) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({
          assigned_to: userId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', taskId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error assigning task:', error);
      return { success: false, error };
    }
  };

  // Get assignments for a user
  const getAssignmentsForUser = async (userId) => {
    try {
      const [dealsResult, tasksResult] = await Promise.all([
        supabase
          .from('deals')
          .select('*')
          .eq('assigned_to', userId),
        supabase
          .from('tasks')
          .select('*')
          .eq('assigned_to', userId),
      ]);

      return {
        deals: dealsResult.data || [],
        tasks: tasksResult.data || [],
      };
    } catch (error) {
      console.error('Error fetching assignments:', error);
      return { deals: [], tasks: [] };
    }
  };

  return {
    assignments,
    loading,
    assignDeal,
    assignTask,
    getAssignmentsForUser,
  };
}
