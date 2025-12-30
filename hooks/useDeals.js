import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDeals = async () => {
    try {
      const { data, error } = await supabase
        .from('deals')
        .select(`
          *,
          supplier:suppliers(id, name, city, logo_url),
          project:projects(id, name, status)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDeals(data || []);
    } catch (error) {
      console.error('Error fetching deals:', error);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchDeals();
      setLoading(false);
    })();
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    await fetchDeals();
    setRefreshing(false);
  };

  const createDeal = async (dealData) => {
    try {
      const { data, error } = await supabase
        .from('deals')
        .insert([dealData])
        .select()
        .single();

      if (error) throw error;
      await fetchDeals();
      return { success: true, data };
    } catch (error) {
      console.error('Error creating deal:', error);
      return { success: false, error };
    }
  };

  const updateDeal = async (id, updates) => {
    try {
      const { error } = await supabase
        .from('deals')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      await fetchDeals();
      return { success: true };
    } catch (error) {
      console.error('Error updating deal:', error);
      return { success: false, error };
    }
  };

  const deleteDeal = async (id) => {
    try {
      const { error } = await supabase
        .from('deals')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchDeals();
      return { success: true };
    } catch (error) {
      console.error('Error deleting deal:', error);
      return { success: false, error };
    }
  };

  const getDealsByStage = (stage) => {
    return deals.filter(d => d.stage === stage);
  };

  const totalValue = deals.reduce((sum, deal) => {
    return sum + (deal.estimated_value || 0);
  }, 0);

  const wonDeals = deals.filter(d => d.is_won);
  const lostDeals = deals.filter(d => d.stage === 'lost');

  return {
    deals,
    loading,
    refreshing,
    refresh,
    createDeal,
    updateDeal,
    deleteDeal,
    getDealsByStage,
    totalValue,
    wonDeals,
    lostDeals,
  };
}
