import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

const PROJECTS_CACHE_KEY = 'cached_projects';

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(PROJECTS_CACHE_KEY);
      if (cached) {
        setProjects(JSON.parse(cached));
      }
    } catch (err) {
      console.error('[useProjects] Cache load error:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(PROJECTS_CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('[useProjects] Cache save error:', err);
    }
  };

  const fetchProjects = useCallback(async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      // Handle missing table error gracefully
      if (fetchError) {
        if (fetchError.code === 'PGRST205' || fetchError.message?.includes('Could not find')) {
          console.warn('[useProjects] Table not found, using local storage');
          await loadFromCache();
          return;
        }
        throw fetchError;
      }

      const projectsData = data || [];
      setProjects(projectsData);
      await saveToCache(projectsData);
    } catch (err) {
      console.error('[useProjects] Fetch error:', err);
      setError(err.message);
      await loadFromCache();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFromCache().then(() => fetchProjects());
  }, [fetchProjects]);

  const refresh = () => fetchProjects(true);

  const createProject = async (projectData) => {
    try {
      // Remove id if present - let DB generate UUID
      const { id: _, ...cleanData } = projectData;
      const supabaseData = {
        ...cleanData,
        status: cleanData.status || 'active',
      };

      const { data, error: createError } = await supabase
        .from('projects')
        .insert([supabaseData])
        .select()
        .single();

      // Handle missing table or RLS error - save locally
      if (createError) {
        if (createError.code === 'PGRST205' || createError.code === '42501' || createError.message?.includes('Could not find')) {
          console.warn('[useProjects] Saving locally');
          const localProject = {
            id: `local_${Date.now()}`,
            ...supabaseData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          const updatedProjects = [localProject, ...projects];
          setProjects(updatedProjects);
          await saveToCache(updatedProjects);
          return { success: true, data: localProject, local: true };
        }
        throw createError;
      }

      setProjects((prev) => [data, ...prev]);
      await saveToCache([data, ...projects]);
      return { success: true, data };
    } catch (err) {
      console.error('[useProjects] Create error:', err);
      return { success: false, error: err.message };
    }
  };

  const updateProject = async (id, updates) => {
    try {
      // Handle local items
      if (String(id).startsWith('local_')) {
        const updatedProjects = projects.map((project) =>
          project.id === id ? { ...project, ...updates, updated_at: new Date().toISOString() } : project
        );
        setProjects(updatedProjects);
        await saveToCache(updatedProjects);
        return { success: true, local: true };
      }

      const { data, error: updateError } = await supabase
        .from('projects')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      // Handle missing table or RLS error - update locally
      if (updateError) {
        if (updateError.code === 'PGRST205' || updateError.code === '42501' || updateError.message?.includes('Could not find')) {
          const updatedProjects = projects.map((project) =>
            project.id === id ? { ...project, ...updates, updated_at: new Date().toISOString() } : project
          );
          setProjects(updatedProjects);
          await saveToCache(updatedProjects);
          return { success: true, local: true };
        }
        throw updateError;
      }

      setProjects((prev) => prev.map((project) => (project.id === id ? data : project)));
      return { success: true, data };
    } catch (err) {
      console.error('[useProjects] Update error:', err);
      return { success: false, error: err.message };
    }
  };

  const deleteProject = async (id) => {
    try {
      // Handle local items
      if (String(id).startsWith('local_')) {
        const updatedProjects = projects.filter((project) => project.id !== id);
        setProjects(updatedProjects);
        await saveToCache(updatedProjects);
        return { success: true, local: true };
      }

      const { error: deleteError } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      // Handle missing table or RLS error - delete locally
      if (deleteError) {
        if (deleteError.code === 'PGRST205' || deleteError.code === '42501' || deleteError.message?.includes('Could not find')) {
          const updatedProjects = projects.filter((project) => project.id !== id);
          setProjects(updatedProjects);
          await saveToCache(updatedProjects);
          return { success: true, local: true };
        }
        throw deleteError;
      }

      setProjects((prev) => prev.filter((project) => project.id !== id));
      return { success: true };
    } catch (err) {
      console.error('[useProjects] Delete error:', err);
      return { success: false, error: err.message };
    }
  };

  // Get projects by status
  const getProjectsByStatus = useCallback((status) => {
    return projects.filter(p => p.status === status);
  }, [projects]);

  // Get active projects count
  const activeProjectsCount = projects.filter(p => p.status === 'active').length;

  // Get completed projects count
  const completedProjectsCount = projects.filter(p => p.status === 'completed').length;

  return {
    projects,
    loading,
    refreshing,
    error,
    refresh,
    createProject,
    updateProject,
    deleteProject,
    getProjectsByStatus,
    activeProjectsCount,
    completedProjectsCount,
  };
}
