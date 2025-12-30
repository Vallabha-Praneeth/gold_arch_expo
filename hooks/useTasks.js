import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TASKS_CACHE_KEY = 'cached_tasks';

export function useTasks(filters = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(TASKS_CACHE_KEY);
      if (cached) {
        setTasks(JSON.parse(cached));
      }
    } catch (err) {
      console.error('[useTasks] Cache error:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(TASKS_CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('[useTasks] Cache save error:', err);
    }
  };

  const fetchTasks = async () => {
    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('tasks')
        .select(`
          *,
          supplier:suppliers(id, company_name),
          project:projects(id, name),
          deal:deals(id, title),
          assignee:assigned_to(id, full_name, email, avatar_url),
          creator:created_by(id, full_name, email, avatar_url)
        `)
        .order('due_date', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      const taskData = data || [];
      await saveToCache(taskData);
      return taskData;
    } catch (err) {
      console.error('[useTasks] Error:', err);
      setError(err.message);
      await loadFromCache();
      return tasks;
    }
  };

  const loadTasks = async () => {
    await loadFromCache();
    setLoading(true);
    const data = await fetchTasks();
    setTasks(data);
    setLoading(false);
  };

  const refresh = async () => {
    setRefreshing(true);
    const data = await fetchTasks();
    setTasks(data);
    setRefreshing(false);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const createTask = async (taskData) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([taskData])
        .select(`
          *,
          supplier:suppliers(id, name),
          project:projects(id, name),
          deal:deals(id, title)
        `)
        .single();

      if (error) throw error;
      await refresh();
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', taskId)
        .select(`
          *,
          supplier:suppliers(id, name),
          project:projects(id, name),
          deal:deals(id, title)
        `)
        .single();

      if (error) throw error;
      await refresh();
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
      await refresh();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const completeTask = async (taskId) => {
    return await updateTask(taskId, {
      status: 'completed',
      completed_at: new Date().toISOString(),
    });
  };

  // Assign task to team member
  const assignTask = async (taskId, userId) => {
    return await updateTask(taskId, {
      assigned_to: userId,
      updated_at: new Date().toISOString(),
    });
  };

  // Unassign task
  const unassignTask = async (taskId) => {
    return await updateTask(taskId, {
      assigned_to: null,
      updated_at: new Date().toISOString(),
    });
  };

  // Change task priority
  const setPriority = async (taskId, priority) => {
    return await updateTask(taskId, {
      priority,
      updated_at: new Date().toISOString(),
    });
  };

  // Filter functions
  const pendingTasks = useMemo(() =>
    tasks.filter(t => t.status === 'pending'), [tasks]);
  const inProgressTasks = useMemo(() =>
    tasks.filter(t => t.status === 'in_progress'), [tasks]);
  const completedTasks = useMemo(() =>
    tasks.filter(t => t.status === 'completed'), [tasks]);

  const overdueTasksCount = useMemo(() => tasks.filter(t =>
    t.status !== 'completed' &&
    t.due_date &&
    new Date(t.due_date) < new Date()
  ).length, [tasks]);

  const todayTasks = useMemo(() => tasks.filter(t => {
    if (!t.due_date) return false;
    const today = new Date().toDateString();
    return new Date(t.due_date).toDateString() === today;
  }), [tasks]);

  // Get tasks by assignee
  const getTasksByAssignee = useCallback((userId) => {
    if (!userId) return tasks.filter(t => !t.assigned_to);
    return tasks.filter(t => t.assigned_to === userId);
  }, [tasks]);

  // Get my tasks (requires current user ID)
  const getMyTasks = useCallback((currentUserId) => {
    return tasks.filter(t => t.assigned_to === currentUserId);
  }, [tasks]);

  // Get unassigned tasks
  const unassignedTasks = useMemo(() =>
    tasks.filter(t => !t.assigned_to && t.status !== 'completed'), [tasks]);

  // Get high priority tasks
  const highPriorityTasks = useMemo(() =>
    tasks.filter(t => t.priority === 'high' && t.status !== 'completed'), [tasks]);

  // Get tasks by project
  const getTasksByProject = useCallback((projectId) => {
    return tasks.filter(t => t.project_id === projectId);
  }, [tasks]);

  // Get tasks by deal
  const getTasksByDeal = useCallback((dealId) => {
    return tasks.filter(t => t.deal_id === dealId);
  }, [tasks]);

  return {
    tasks,
    loading,
    refreshing,
    error,
    refresh,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    assignTask,
    unassignTask,
    setPriority,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    overdueTasksCount,
    todayTasks,
    unassignedTasks,
    highPriorityTasks,
    getTasksByAssignee,
    getMyTasks,
    getTasksByProject,
    getTasksByDeal,
  };
}
