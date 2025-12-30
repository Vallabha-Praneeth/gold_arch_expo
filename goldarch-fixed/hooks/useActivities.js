import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACTIVITIES_CACHE_KEY = 'cached_activities';

export function useActivities(dealId = null) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(ACTIVITIES_CACHE_KEY);
      if (cached) {
        setActivities(JSON.parse(cached));
      }
    } catch (err) {
      console.warn('[useActivities] Cache error:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(ACTIVITIES_CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('[useActivities] Cache save error:', err);
    }
  };

  const fetchActivities = async () => {
    try {
      // Use simple query without joins to avoid foreign key errors
      let query = supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false });

      if (dealId) {
        query = query.eq('deal_id', dealId);
      }

      const { data, error } = await query;

      // Handle missing table or relationship errors gracefully
      if (error) {
        if (error.code === 'PGRST200' || error.code === 'PGRST205' || error.message?.includes('Could not find')) {
          console.warn('[useActivities] Table/relationship not found, using cache');
          await loadFromCache();
          return;
        }
        throw error;
      }

      const activitiesData = data || [];
      setActivities(activitiesData);
      await saveToCache(activitiesData);
    } catch (error) {
      console.warn('[useActivities] Fetch error:', error.message);
      await loadFromCache();
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchActivities();
      setLoading(false);
    })();
  }, [dealId]);

  const refresh = async () => {
    setRefreshing(true);
    await fetchActivities();
    setRefreshing(false);
  };

  const createActivity = async (activityData) => {
    try {
      // Remove id if present - let DB generate UUID
      const { id: _, ...supabaseData } = activityData;

      const { data, error } = await supabase
        .from('activities')
        .insert([supabaseData])
        .select()
        .single();

      // Handle missing table error - save locally
      if (error) {
        if (error.code === 'PGRST205' || error.code === '42501' || error.message?.includes('Could not find')) {
          console.warn('[useActivities] Saving locally');
          const localActivity = {
            id: `local_${Date.now()}`,
            ...supabaseData,
            created_at: new Date().toISOString(),
          };
          const updated = [localActivity, ...activities];
          setActivities(updated);
          await saveToCache(updated);
          return { success: true, data: localActivity, local: true };
        }
        throw error;
      }

      await fetchActivities();
      return { success: true, data };
    } catch (error) {
      console.warn('[useActivities] Create error:', error.message);
      return { success: false, error };
    }
  };

  const updateActivity = async (id, updates) => {
    try {
      const { error } = await supabase
        .from('activities')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      await fetchActivities();
      return { success: true };
    } catch (error) {
      console.error('Error updating activity:', error);
      return { success: false, error };
    }
  };

  const deleteActivity = async (id) => {
    try {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchActivities();
      return { success: true };
    } catch (error) {
      console.error('Error deleting activity:', error);
      return { success: false, error };
    }
  };

  const getActivitiesByType = (type) => {
    return activities.filter(a => a.activity_type === type);
  };

  const recentActivities = activities.slice(0, 10);
  const todayActivities = activities.filter(a => {
    const today = new Date().toDateString();
    const activityDate = new Date(a.created_at).toDateString();
    return today === activityDate;
  });

  return {
    activities,
    loading,
    refreshing,
    refresh,
    createActivity,
    updateActivity,
    deleteActivity,
    getActivitiesByType,
    recentActivities,
    todayActivities,
  };
}
