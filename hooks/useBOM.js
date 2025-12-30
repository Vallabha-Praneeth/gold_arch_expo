import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useBOM(projectId) {
  const [bomItems, setBomItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBOMItems = async () => {
    if (!projectId) return;

    try {
      const { data, error } = await supabase
        .from('project_bom_items')
        .select(`
          *,
          supplier:suppliers(id, name, city, logo_url, owner_rating)
        `)
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBomItems(data || []);
    } catch (error) {
      console.error('Error fetching BOM items:', error);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchBOMItems();
      setLoading(false);
    })();
  }, [projectId]);

  const addBOMItem = async (itemData) => {
    try {
      const { data, error } = await supabase
        .from('project_bom_items')
        .insert([{ ...itemData, project_id: projectId }])
        .select()
        .single();

      if (error) throw error;
      await fetchBOMItems();
      return { success: true, data };
    } catch (error) {
      console.error('Error adding BOM item:', error);
      return { success: false, error };
    }
  };

  const updateBOMItem = async (id, updates) => {
    try {
      const { error } = await supabase
        .from('project_bom_items')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      await fetchBOMItems();
      return { success: true };
    } catch (error) {
      console.error('Error updating BOM item:', error);
      return { success: false, error };
    }
  };

  const deleteBOMItem = async (id) => {
    try {
      const { error } = await supabase
        .from('project_bom_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchBOMItems();
      return { success: true };
    } catch (error) {
      console.error('Error deleting BOM item:', error);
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
