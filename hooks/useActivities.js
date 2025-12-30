import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useActivities(dealId = null) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchActivities = async () => {
    try {
      let query = supabase
        .from('activities')
        .select(`
          *,
          deal:deals(id, title),
          supplier:suppliers(id, name),
          project:projects(id, name)
        `)
        .order('created_at', { ascending: false });

      if (dealId) {
        query = query.eq('deal_id', dealId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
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
      const { data, error } = await supabase
        .from('activities')
        .insert([activityData])
        .select()
        .single();

      if (error) throw error;
      await fetchActivities();
      return { success: true, data };
    } catch (error) {
      console.error('Error creating activity:', error);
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
