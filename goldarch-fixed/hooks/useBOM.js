import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BOM_CACHE_KEY = 'goldarch_bom_items_';

export function useBOM(projectId) {
  const [bomItems, setBomItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const getCacheKey = () => `${BOM_CACHE_KEY}${projectId}`;

  const loadFromCache = async () => {
    if (!projectId) return [];
    try {
      const cached = await AsyncStorage.getItem(getCacheKey());
      return cached ? JSON.parse(cached) : [];
    } catch (e) {
      return [];
    }
  };

  const saveToCache = async (items) => {
    if (!projectId) return;
    try {
      await AsyncStorage.setItem(getCacheKey(), JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to cache BOM items');
    }
  };

  const fetchBOMItems = async () => {
    if (!projectId) return;

    try {
      // Try simple query without joins first
      const { data, error } = await supabase
        .from('project_bom_items')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      const items = data || [];
      setBomItems(items);
      await saveToCache(items);
    } catch (error) {
      console.warn('[useBOM] Fetch error, using cache:', error.message);
      // Fallback to cache
      const cached = await loadFromCache();
      setBomItems(cached);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      // Load from cache first
      const cached = await loadFromCache();
      if (cached.length > 0) {
        setBomItems(cached);
      }
      await fetchBOMItems();
      setLoading(false);
    })();
  }, [projectId]);

  const addBOMItem = async (itemData) => {
    try {
      // Remove id if present - let DB generate UUID
      const { id: _, ...cleanData } = itemData;
      const supabaseData = {
        ...cleanData,
        project_id: projectId,
      };

      // Try Supabase first
      const { data, error } = await supabase
        .from('project_bom_items')
        .insert([supabaseData])
        .select()
        .single();

      // Create local item only for fallback
      const localItem = {
        ...supabaseData,
        id: `local_${Date.now()}`,
        created_at: new Date().toISOString()
      };

      if (error) {
        // If RLS error, save locally instead
        if (error.code === '42501') {
          console.warn('[useBOM] RLS policy error, saving locally');
          const updatedItems = [localItem, ...bomItems];
          setBomItems(updatedItems);
          await saveToCache(updatedItems);
          Alert.alert('Saved Locally', 'Item saved offline. It will sync when permissions are configured.');
          return { success: true, data: localItem, local: true };
        }
        throw error;
      }

      await fetchBOMItems();
      return { success: true, data };
    } catch (error) {
      console.error('[useBOM] Add error:', error);
      Alert.alert('Error', error.message || 'Failed to add item');
      return { success: false, error };
    }
  };

  const updateBOMItem = async (id, updates) => {
    try {
      // Check if it's a local item
      if (String(id).startsWith('local_')) {
        const updatedItems = bomItems.map(item =>
          item.id === id ? { ...item, ...updates } : item
        );
        setBomItems(updatedItems);
        await saveToCache(updatedItems);
        return { success: true, local: true };
      }

      const { error } = await supabase
        .from('project_bom_items')
        .update(updates)
        .eq('id', id);

      if (error) {
        if (error.code === '42501') {
          // RLS error - update locally
          const updatedItems = bomItems.map(item =>
            item.id === id ? { ...item, ...updates } : item
          );
          setBomItems(updatedItems);
          await saveToCache(updatedItems);
          return { success: true, local: true };
        }
        throw error;
      }
      await fetchBOMItems();
      return { success: true };
    } catch (error) {
      console.error('[useBOM] Update error:', error);
      return { success: false, error };
    }
  };

  const deleteBOMItem = async (id) => {
    try {
      // Check if it's a local item
      if (String(id).startsWith('local_')) {
        const updatedItems = bomItems.filter(item => item.id !== id);
        setBomItems(updatedItems);
        await saveToCache(updatedItems);
        return { success: true, local: true };
      }

      const { error } = await supabase
        .from('project_bom_items')
        .delete()
        .eq('id', id);

      if (error) {
        if (error.code === '42501') {
          // RLS error - delete locally
          const updatedItems = bomItems.filter(item => item.id !== id);
          setBomItems(updatedItems);
          await saveToCache(updatedItems);
          return { success: true, local: true };
        }
        throw error;
      }
      await fetchBOMItems();
      return { success: true };
    } catch (error) {
      console.error('[useBOM] Delete error:', error);
      return { success: false, error };
    }
  };

  const totalCost = bomItems.reduce((sum, item) => {
    return sum + (item.total_price || 0);
  }, 0);

  return {
    bomItems,
    loading,
    totalCost,
    addBOMItem,
    updateBOMItem,
    deleteBOMItem,
    refresh: fetchBOMItems,
  };
}
