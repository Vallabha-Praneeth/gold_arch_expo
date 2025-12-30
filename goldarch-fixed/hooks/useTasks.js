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
      // Try simple query first without joins that may fail
      const { data, error: fetchError } = await supabase
        .from('tasks')
        .select('*')
        .order('due_date', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: false });

      // Handle missing table error gracefully
      if (fetchError) {
        if (fetchError.code === 'PGRST205' || fetchError.message?.includes('Could not find')) {
          console.warn('[useTasks] Table not found, using local storage');
          await loadFromCache();
          return tasks;
        }
        throw fetchError;
      }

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
      // Remove id if present - let DB generate UUID
      const { id: _, ...cleanData } = taskData;
      const supabaseData = {
        ...cleanData,
        status: cleanData.status || 'pending',
      };

      const { data, error: createError } = await supabase
        .from('tasks')
        .insert([supabaseData])
        .select('*')
        .single();

      // Handle missing table or RLS error - save locally
      if (createError) {
        if (createError.code === 'PGRST205' || createError.code === '42501' || createError.message?.includes('Could not find')) {
          console.warn('[useTasks] Saving locally');
          const localTask = {
            id: `local_${Date.now()}`,
            ...supabaseData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          const updatedTasks = [localTask, ...tasks];
          setTasks(updatedTasks);
          await saveToCache(updatedTasks);
          return { success: true, data: localTask, local: true };
        }
        throw createError;
      }

      setTasks((prev) => [data, ...prev]);
      await saveToCache([data, ...tasks]);
      return { success: true, data };
    } catch (err) {
      console.error('[useTasks] Create error:', err);
      return { success: false, error: err.message };
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      // Handle local items
      if (String(taskId).startsWith('local_')) {
        const updatedTasks = tasks.map((task) =>
          task.id === taskId ? { ...task, ...updates, updated_at: new Date().toISOString() } : task
        );
        setTasks(updatedTasks);
        await saveToCache(updatedTasks);
        return { success: true, local: true };
      }

      const { data, error: updateError } = await supabase
        .from('tasks')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', taskId)
        .select('*')
        .single();

      // Handle missing table or RLS error - update locally
      if (updateError) {
        if (updateError.code === 'PGRST205' || updateError.code === '42501' || updateError.message?.includes('Could not find')) {
          const updatedTasks = tasks.map((task) =>
            task.id === taskId ? { ...task, ...updates, updated_at: new Date().toISOString() } : task
          );
          setTasks(updatedTasks);
          await saveToCache(updatedTasks);
          return { success: true, local: true };
        }
        throw updateError;
      }

      setTasks((prev) => prev.map((task) => (task.id === taskId ? data : task)));
      return { success: true, data };
    } catch (err) {
      console.error('[useTasks] Update error:', err);
      return { success: false, error: err.message };
    }
  };

  const deleteTask = async (taskId) => {
    try {
      // Handle local items
      if (String(taskId).startsWith('local_')) {
        const updatedTasks = tasks.filter((task) => task.id !== taskId);
        setTasks(updatedTasks);
        await saveToCache(updatedTasks);
        return { success: true, local: true };
      }

      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      // Handle missing table or RLS error - delete locally
      if (deleteError) {
        if (deleteError.code === 'PGRST205' || deleteError.code === '42501' || deleteError.message?.includes('Could not find')) {
          const updatedTasks = tasks.filter((task) => task.id !== taskId);
          setTasks(updatedTasks);
          await saveToCache(updatedTasks);
          return { success: true, local: true };
        }
        throw deleteError;
      }

      setTasks((prev) => prev.filter((task) => task.id !== taskId));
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
