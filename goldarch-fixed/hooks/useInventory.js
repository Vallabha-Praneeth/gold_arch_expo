import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

const INVENTORY_CACHE_KEY = 'inventory_items';
const LOW_STOCK_THRESHOLD_DEFAULT = 10;

// Default inventory categories
const INVENTORY_CATEGORIES = [
  'Raw Materials',
  'Building Materials',
  'Electrical',
  'Plumbing',
  'Hardware',
  'Tools',
  'Safety Equipment',
  'Finishing Materials',
  'Other',
];

const UNITS = [
  { value: 'pieces', label: 'Pieces (pcs)' },
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'lbs', label: 'Pounds (lbs)' },
  { value: 'meters', label: 'Meters (m)' },
  { value: 'feet', label: 'Feet (ft)' },
  { value: 'liters', label: 'Liters (L)' },
  { value: 'gallons', label: 'Gallons (gal)' },
  { value: 'boxes', label: 'Boxes' },
  { value: 'rolls', label: 'Rolls' },
  { value: 'sheets', label: 'Sheets' },
  { value: 'bags', label: 'Bags' },
  { value: 'pallets', label: 'Pallets' },
];

export function useInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(INVENTORY_CACHE_KEY);
      if (cached) {
        setItems(JSON.parse(cached));
      }
    } catch (err) {
      console.error('Error loading inventory cache:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(INVENTORY_CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Error saving inventory cache:', err);
    }
  };

  const fetchInventory = useCallback(async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('inventory')
        .select('*')
        .order('name', { ascending: true });

      // Handle missing table error gracefully
      if (fetchError) {
        if (fetchError.code === 'PGRST205' || fetchError.message?.includes('Could not find')) {
          console.warn('[useInventory] Table not found, using local storage');
          await loadFromCache();
          return;
        }
        throw fetchError;
      }

      const inventoryItems = data || [];
      setItems(inventoryItems);
      await saveToCache(inventoryItems);
    } catch (err) {
      console.error('Error fetching inventory:', err);
      setError(err.message);
      await loadFromCache();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFromCache().then(() => fetchInventory());
  }, [fetchInventory]);

  const createItem = async (itemData) => {
    try {
      // Data to send to Supabase (no id - let DB generate UUID)
      const supabaseData = {
        name: itemData.name,
        description: itemData.description || null,
        category: itemData.category || 'Other',
        sku: itemData.sku || null,
        unit: itemData.unit || 'pieces',
        quantity: itemData.quantity || 0,
        min_quantity: itemData.min_quantity || LOW_STOCK_THRESHOLD_DEFAULT,
        unit_price: itemData.unit_price || 0,
        supplier_id: itemData.supplier_id || null,
        location: itemData.location || null,
        notes: itemData.notes || null,
      };

      // Try Supabase first
      const { data, error: createError } = await supabase
        .from('inventory')
        .insert(supabaseData)
        .select('*')
        .single();

      // Handle missing table - save locally
      if (createError) {
        if (createError.code === 'PGRST205' || createError.code === '42501' || createError.message?.includes('Could not find')) {
          console.warn('[useInventory] Saving locally');
          const localItem = {
            id: `local_${Date.now()}`,
            ...supabaseData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          const updatedItems = [...items, localItem].sort((a, b) => a.name.localeCompare(b.name));
          setItems(updatedItems);
          await saveToCache(updatedItems);
          return { success: true, data: localItem, local: true };
        }
        throw createError;
      }

      setItems((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      return { success: true, data };
    } catch (err) {
      console.error('Error creating inventory item:', err);
      return { success: false, error: err.message };
    }
  };

  const updateItem = async (id, updates) => {
    try {
      // Handle local items
      if (String(id).startsWith('local_')) {
        const updatedItems = items.map((item) =>
          item.id === id ? { ...item, ...updates, updated_at: new Date().toISOString() } : item
        );
        setItems(updatedItems);
        await saveToCache(updatedItems);
        return { success: true, local: true };
      }

      const { data, error: updateError } = await supabase
        .from('inventory')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select('*')
        .single();

      // Handle missing table - update locally
      if (updateError) {
        if (updateError.code === 'PGRST205' || updateError.message?.includes('Could not find')) {
          const updatedItems = items.map((item) =>
            item.id === id ? { ...item, ...updates, updated_at: new Date().toISOString() } : item
          );
          setItems(updatedItems);
          await saveToCache(updatedItems);
          return { success: true, local: true };
        }
        throw updateError;
      }

      setItems((prev) =>
        prev.map((item) => (item.id === id ? data : item))
      );
      return { success: true, data };
    } catch (err) {
      console.error('Error updating inventory item:', err);
      return { success: false, error: err.message };
    }
  };

  const deleteItem = async (id) => {
    try {
      // Handle local items
      if (String(id).startsWith('local_')) {
        const updatedItems = items.filter((item) => item.id !== id);
        setItems(updatedItems);
        await saveToCache(updatedItems);
        return { success: true, local: true };
      }

      const { error: deleteError } = await supabase
        .from('inventory')
        .delete()
        .eq('id', id);

      // Handle missing table - delete locally
      if (deleteError) {
        if (deleteError.code === 'PGRST205' || deleteError.message?.includes('Could not find')) {
          const updatedItems = items.filter((item) => item.id !== id);
          setItems(updatedItems);
          await saveToCache(updatedItems);
          return { success: true, local: true };
        }
        throw deleteError;
      }

      setItems((prev) => prev.filter((item) => item.id !== id));
      return { success: true };
    } catch (err) {
      console.error('Error deleting inventory item:', err);
      return { success: false, error: err.message };
    }
  };

  const adjustQuantity = async (id, adjustment, reason = '') => {
    const item = items.find((i) => i.id === id);
    if (!item) return { success: false, error: 'Item not found' };

    const newQuantity = Math.max(0, item.quantity + adjustment);
    return updateItem(id, { quantity: newQuantity });
  };

  const getLowStockItems = useCallback(() => {
    return items.filter((item) => item.quantity <= item.min_quantity);
  }, [items]);

  const getOutOfStockItems = useCallback(() => {
    return items.filter((item) => item.quantity === 0);
  }, [items]);

  const getItemsByCategory = useCallback((category) => {
    return items.filter((item) => item.category === category);
  }, [items]);

  const getItemsBySupplier = useCallback((supplierId) => {
    return items.filter((item) => item.supplier_id === supplierId);
  }, [items]);

  const getTotalInventoryValue = useCallback(() => {
    return items.reduce((total, item) => {
      return total + (item.quantity * (item.unit_price || 0));
    }, 0);
  }, [items]);

  const searchItems = useCallback((query) => {
    if (!query.trim()) return items;
    const lowerQuery = query.toLowerCase();
    return items.filter((item) =>
      item.name.toLowerCase().includes(lowerQuery) ||
      item.sku?.toLowerCase().includes(lowerQuery) ||
      item.category?.toLowerCase().includes(lowerQuery) ||
      item.description?.toLowerCase().includes(lowerQuery)
    );
  }, [items]);

  return {
    items,
    loading,
    refreshing,
    error,
    refresh: () => fetchInventory(true),
    createItem,
    updateItem,
    deleteItem,
    adjustQuantity,
    getLowStockItems,
    getOutOfStockItems,
    getItemsByCategory,
    getItemsBySupplier,
    getTotalInventoryValue,
    searchItems,
    categories: INVENTORY_CATEGORIES,
    units: UNITS,
  };
}

export function useInventoryItem(itemId) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchItem = useCallback(async () => {
    if (!itemId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('inventory')
        .select('*')
        .eq('id', itemId)
        .single();

      if (fetchError) throw fetchError;
      setItem(data);
    } catch (err) {
      console.error('Error fetching inventory item:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    fetchItem();
  }, [fetchItem]);

  return {
    item,
    loading,
    error,
    refresh: fetchItem,
  };
}

export function useInventoryStats() {
  const { items } = useInventory();

  const stats = {
    totalItems: items.length,
    totalValue: items.reduce((sum, item) => sum + (item.quantity * (item.unit_price || 0)), 0),
    lowStockCount: items.filter((item) => item.quantity <= item.min_quantity && item.quantity > 0).length,
    outOfStockCount: items.filter((item) => item.quantity === 0).length,
    categoryCounts: {},
  };

  items.forEach((item) => {
    const category = item.category || 'Other';
    stats.categoryCounts[category] = (stats.categoryCounts[category] || 0) + 1;
  });

  return stats;
}
