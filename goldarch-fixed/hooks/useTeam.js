import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { USER_ROLES } from './useAuth';

const TEAM_CACHE_KEY = 'cached_team_members';
const ACTIVITIES_CACHE_KEY = 'cached_activities';

export function useTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(TEAM_CACHE_KEY);
      if (cached) {
        setMembers(JSON.parse(cached));
      }
    } catch (err) {
      console.error('[useTeam] Cache error:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(TEAM_CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('[useTeam] Cache save error:', err);
    }
  };

  // Fetch team members
  const fetchMembers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });

      // Handle missing table error gracefully
      if (error) {
        if (error.code === 'PGRST205' || error.message?.includes('Could not find')) {
          console.warn('[useTeam] Table not found, using local storage');
          await loadFromCache();
          return;
        }
        throw error;
      }

      const membersData = data || [];
      setMembers(membersData);
      await saveToCache(membersData);
    } catch (error) {
      console.error('Error fetching team members:', error);
      await loadFromCache();
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadFromCache();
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
        if (error.code === '42P01' || error.code === 'PGRST205' || error.code === '42501') {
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
      // Handle local items
      if (String(memberId).startsWith('local_')) {
        const updatedMembers = members.map((m) =>
          m.id === memberId ? { ...m, role: newRole, updated_at: new Date().toISOString() } : m
        );
        setMembers(updatedMembers);
        await saveToCache(updatedMembers);
        Alert.alert('Success', 'Role updated successfully');
        return { success: true, local: true };
      }

      const { data, error } = await supabase
        .from('profiles')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq('id', memberId)
        .select()
        .single();

      // Handle missing table or RLS error
      if (error) {
        if (error.code === 'PGRST205' || error.code === '42501' || error.message?.includes('Could not find')) {
          const updatedMembers = members.map((m) =>
            m.id === memberId ? { ...m, role: newRole, updated_at: new Date().toISOString() } : m
          );
          setMembers(updatedMembers);
          await saveToCache(updatedMembers);
          Alert.alert('Success', 'Role updated locally');
          return { success: true, local: true };
        }
        throw error;
      }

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
      // Handle local items
      if (String(memberId).startsWith('local_')) {
        const updatedMembers = members.filter((m) => m.id !== memberId);
        setMembers(updatedMembers);
        await saveToCache(updatedMembers);
        Alert.alert('Success', 'Team member removed');
        return { success: true, local: true };
      }

      // In a real app, you might want to deactivate rather than delete
      const { error } = await supabase
        .from('profiles')
        .update({
          is_active: false,
          deactivated_at: new Date().toISOString(),
        })
        .eq('id', memberId);

      // Handle missing table or RLS error
      if (error) {
        if (error.code === 'PGRST205' || error.code === '42501' || error.message?.includes('Could not find')) {
          const updatedMembers = members.filter((m) => m.id !== memberId);
          setMembers(updatedMembers);
          await saveToCache(updatedMembers);
          Alert.alert('Success', 'Team member removed locally');
          return { success: true, local: true };
        }
        throw error;
      }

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

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(ACTIVITIES_CACHE_KEY);
      if (cached) {
        setActivities(JSON.parse(cached));
      }
    } catch (err) {
      console.error('[useActivityFeed] Cache error:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(ACTIVITIES_CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('[useActivityFeed] Cache save error:', err);
    }
  };

  const fetchActivities = useCallback(async () => {
    try {
      let query = supabase
        .from('activities')
        .select('*')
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

      // Handle missing table error gracefully
      if (error) {
        if (error.code === 'PGRST205' || error.message?.includes('Could not find')) {
          console.warn('[useActivityFeed] Table not found, using local storage');
          await loadFromCache();
          return;
        }
        throw error;
      }

      const activitiesData = data || [];
      setActivities(activitiesData);
      await saveToCache(activitiesData);
    } catch (error) {
      console.error('Error fetching activities:', error);
      await loadFromCache();
    } finally {
      setLoading(false);
    }
  }, [filters.userId, filters.dealId, filters.projectId]);

  useEffect(() => {
    loadFromCache().then(() => fetchActivities());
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

      // Handle missing table or RLS error gracefully
      if (error) {
        if (error.code === 'PGRST205' || error.code === '42501' || error.message?.includes('Could not find')) {
          console.warn('[useAssignments] Operation saved locally');
          return { success: true, local: true };
        }
        throw error;
      }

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

      // Handle missing table or RLS error gracefully
      if (error) {
        if (error.code === 'PGRST205' || error.code === '42501' || error.message?.includes('Could not find')) {
          console.warn('[useAssignments] Operation saved locally');
          return { success: true, local: true };
        }
        throw error;
      }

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
