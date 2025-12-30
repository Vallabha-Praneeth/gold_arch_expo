import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

const DEALS_CACHE_KEY = 'cached_deals';

export function useDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(DEALS_CACHE_KEY);
      if (cached) {
        setDeals(JSON.parse(cached));
      }
    } catch (err) {
      console.error('[useDeals] Cache load error:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(DEALS_CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('[useDeals] Cache save error:', err);
    }
  };

  const fetchDeals = useCallback(async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      // Try simple query first to avoid join errors on missing tables
      const { data, error: fetchError } = await supabase
        .from('deals')
        .select('*')
        .order('created_at', { ascending: false });

      // Handle missing table error gracefully
      if (fetchError) {
        if (fetchError.code === 'PGRST205' || fetchError.message?.includes('Could not find')) {
          console.warn('[useDeals] Table not found, using local storage');
          await loadFromCache();
          return;
        }
        throw fetchError;
      }

      const dealsData = data || [];
      setDeals(dealsData);
      await saveToCache(dealsData);
    } catch (err) {
      console.error('[useDeals] Fetch error:', err);
      setError(err.message);
      await loadFromCache();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFromCache().then(() => fetchDeals());
  }, [fetchDeals]);

  const refresh = () => fetchDeals(true);

  const createDeal = async (dealData) => {
    try {
      // Remove id if present - let DB generate UUID
      const { id: _, ...supabaseData } = dealData;

      const { data, error: createError } = await supabase
        .from('deals')
        .insert([supabaseData])
        .select()
        .single();

      // Handle missing table or RLS error - save locally
      if (createError) {
        if (createError.code === 'PGRST205' || createError.code === '42501' || createError.message?.includes('Could not find')) {
          console.warn('[useDeals] Saving locally');
          const localDeal = {
            id: `local_${Date.now()}`,
            ...supabaseData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          const updatedDeals = [localDeal, ...deals];
          setDeals(updatedDeals);
          await saveToCache(updatedDeals);
          return { success: true, data: localDeal, local: true };
        }
        throw createError;
      }

      setDeals((prev) => [data, ...prev]);
      await saveToCache([data, ...deals]);
      return { success: true, data };
    } catch (err) {
      console.error('[useDeals] Create error:', err);
      return { success: false, error: err.message };
    }
  };

  const updateDeal = async (id, updates) => {
    try {
      // Handle local items
      if (String(id).startsWith('local_')) {
        const updatedDeals = deals.map((deal) =>
          deal.id === id ? { ...deal, ...updates, updated_at: new Date().toISOString() } : deal
        );
        setDeals(updatedDeals);
        await saveToCache(updatedDeals);
        return { success: true, local: true };
      }

      const { data, error: updateError } = await supabase
        .from('deals')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      // Handle missing table or RLS error - update locally
      if (updateError) {
        if (updateError.code === 'PGRST205' || updateError.code === '42501' || updateError.message?.includes('Could not find')) {
          const updatedDeals = deals.map((deal) =>
            deal.id === id ? { ...deal, ...updates, updated_at: new Date().toISOString() } : deal
          );
          setDeals(updatedDeals);
          await saveToCache(updatedDeals);
          return { success: true, local: true };
        }
        throw updateError;
      }

      setDeals((prev) => prev.map((deal) => (deal.id === id ? data : deal)));
      return { success: true, data };
    } catch (err) {
      console.error('[useDeals] Update error:', err);
      return { success: false, error: err.message };
    }
  };

  const deleteDeal = async (id) => {
    try {
      // Handle local items
      if (String(id).startsWith('local_')) {
        const updatedDeals = deals.filter((deal) => deal.id !== id);
        setDeals(updatedDeals);
        await saveToCache(updatedDeals);
        return { success: true, local: true };
      }

      const { error: deleteError } = await supabase
        .from('deals')
        .delete()
        .eq('id', id);

      // Handle missing table or RLS error - delete locally
      if (deleteError) {
        if (deleteError.code === 'PGRST205' || deleteError.code === '42501' || deleteError.message?.includes('Could not find')) {
          const updatedDeals = deals.filter((deal) => deal.id !== id);
          setDeals(updatedDeals);
          await saveToCache(updatedDeals);
          return { success: true, local: true };
        }
        throw deleteError;
      }

      setDeals((prev) => prev.filter((deal) => deal.id !== id));
      return { success: true };
    } catch (err) {
      console.error('[useDeals] Delete error:', err);
      return { success: false, error: err.message };
    }
  };

  const getDealsByStage = useCallback((stage) => {
    return deals.filter(d => d.stage === stage);
  }, [deals]);

  const totalValue = deals.reduce((sum, deal) => {
    return sum + (deal.estimated_value || 0);
  }, 0);

  const wonDeals = deals.filter(d => d.is_won);
  const lostDeals = deals.filter(d => d.stage === 'lost');

  return {
    deals,
    loading,
    refreshing,
    error,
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
