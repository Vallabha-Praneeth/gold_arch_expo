import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

const MOVEMENTS_CACHE_KEY = 'stock_movements';

const MOVEMENT_TYPES = {
  IN: 'in',
  OUT: 'out',
  ADJUSTMENT: 'adjustment',
  TRANSFER: 'transfer',
  RETURN: 'return',
  DAMAGED: 'damaged',
  EXPIRED: 'expired',
};

const MOVEMENT_REASONS = {
  [MOVEMENT_TYPES.IN]: [
    'Purchase Order',
    'Return from Project',
    'Inventory Correction',
    'Transfer In',
    'Other',
  ],
  [MOVEMENT_TYPES.OUT]: [
    'Project Allocation',
    'Sale',
    'Transfer Out',
    'Sample',
    'Other',
  ],
  [MOVEMENT_TYPES.ADJUSTMENT]: [
    'Physical Count',
    'System Correction',
    'Audit Adjustment',
    'Other',
  ],
  [MOVEMENT_TYPES.RETURN]: [
    'Defective',
    'Wrong Item',
    'Excess',
    'Other',
  ],
  [MOVEMENT_TYPES.DAMAGED]: [
    'Storage Damage',
    'Transit Damage',
    'Handling Damage',
    'Other',
  ],
  [MOVEMENT_TYPES.EXPIRED]: [
    'Past Expiry Date',
    'Quality Degradation',
    'Other',
  ],
};

export function useStockMovements(inventoryId = null) {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const getCacheKey = () => {
    return inventoryId ? `${MOVEMENTS_CACHE_KEY}_${inventoryId}` : MOVEMENTS_CACHE_KEY;
  };

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(getCacheKey());
      if (cached) {
        setMovements(JSON.parse(cached));
      }
    } catch (err) {
      console.error('Error loading movements cache:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(getCacheKey(), JSON.stringify(data));
    } catch (err) {
      console.error('Error saving movements cache:', err);
    }
  };

  const fetchMovements = useCallback(async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      let query = supabase
        .from('stock_movements')
        .select(`
          *,
          inventory:inventory_id (
            id,
            name,
            sku,
            unit
          ),
          project:project_id (
            id,
            name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      if (inventoryId) {
        query = query.eq('inventory_id', inventoryId);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      const movementData = data || [];
      setMovements(movementData);
      await saveToCache(movementData);
    } catch (err) {
      console.error('Error fetching stock movements:', err);
      setError(err.message);
      await loadFromCache();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [inventoryId]);

  useEffect(() => {
    loadFromCache().then(() => fetchMovements());
  }, [fetchMovements]);

  const recordMovement = async (movementData) => {
    try {
      // First, get current inventory quantity
      const { data: currentInventory, error: inventoryError } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('id', movementData.inventory_id)
        .single();

      if (inventoryError) throw inventoryError;

      const currentQty = currentInventory.quantity || 0;
      let newQuantity = currentQty;
      const quantityChange = Math.abs(movementData.quantity);

      // Calculate new quantity based on movement type
      switch (movementData.type) {
        case MOVEMENT_TYPES.IN:
        case MOVEMENT_TYPES.RETURN:
          newQuantity = currentQty + quantityChange;
          break;
        case MOVEMENT_TYPES.OUT:
        case MOVEMENT_TYPES.DAMAGED:
        case MOVEMENT_TYPES.EXPIRED:
          newQuantity = Math.max(0, currentQty - quantityChange);
          break;
        case MOVEMENT_TYPES.ADJUSTMENT:
          newQuantity = movementData.quantity; // Direct set for adjustments
          break;
        default:
          break;
      }

      // Create the movement record
      const newMovement = {
        inventory_id: movementData.inventory_id,
        type: movementData.type,
        quantity: quantityChange,
        quantity_before: currentQty,
        quantity_after: newQuantity,
        reason: movementData.reason || null,
        notes: movementData.notes || null,
        project_id: movementData.project_id || null,
        reference_number: movementData.reference_number || null,
        performed_by: movementData.performed_by || null,
        created_at: new Date().toISOString(),
      };

      const { data: movement, error: movementError } = await supabase
        .from('stock_movements')
        .insert(newMovement)
        .select(`
          *,
          inventory:inventory_id (
            id,
            name,
            sku,
            unit
          ),
          project:project_id (
            id,
            name
          )
        `)
        .single();

      if (movementError) throw movementError;

      // Update inventory quantity
      const { error: updateError } = await supabase
        .from('inventory')
        .update({
          quantity: newQuantity,
          updated_at: new Date().toISOString(),
        })
        .eq('id', movementData.inventory_id);

      if (updateError) throw updateError;

      setMovements((prev) => [movement, ...prev]);
      return { success: true, data: movement, newQuantity };
    } catch (err) {
      console.error('Error recording stock movement:', err);
      return { success: false, error: err.message };
    }
  };

  const stockIn = async (inventoryId, quantity, reason, notes = '', referenceNumber = '') => {
    return recordMovement({
      inventory_id: inventoryId,
      type: MOVEMENT_TYPES.IN,
      quantity,
      reason,
      notes,
      reference_number: referenceNumber,
    });
  };

  const stockOut = async (inventoryId, quantity, reason, projectId = null, notes = '') => {
    return recordMovement({
      inventory_id: inventoryId,
      type: MOVEMENT_TYPES.OUT,
      quantity,
      reason,
      project_id: projectId,
      notes,
    });
  };

  const adjustStock = async (inventoryId, newQuantity, reason, notes = '') => {
    return recordMovement({
      inventory_id: inventoryId,
      type: MOVEMENT_TYPES.ADJUSTMENT,
      quantity: newQuantity,
      reason,
      notes,
    });
  };

  const returnStock = async (inventoryId, quantity, reason, notes = '') => {
    return recordMovement({
      inventory_id: inventoryId,
      type: MOVEMENT_TYPES.RETURN,
      quantity,
      reason,
      notes,
    });
  };

  const markDamaged = async (inventoryId, quantity, reason, notes = '') => {
    return recordMovement({
      inventory_id: inventoryId,
      type: MOVEMENT_TYPES.DAMAGED,
      quantity,
      reason,
      notes,
    });
  };

  const getMovementsByDateRange = useCallback((startDate, endDate) => {
    return movements.filter((m) => {
      const movementDate = new Date(m.created_at);
      return movementDate >= startDate && movementDate <= endDate;
    });
  }, [movements]);

  const getMovementsByType = useCallback((type) => {
    return movements.filter((m) => m.type === type);
  }, [movements]);

  const getMovementsByProject = useCallback((projectId) => {
    return movements.filter((m) => m.project_id === projectId);
  }, [movements]);

  const getRecentMovements = useCallback((limit = 10) => {
    return movements.slice(0, limit);
  }, [movements]);

  return {
    movements,
    loading,
    refreshing,
    error,
    refresh: () => fetchMovements(true),
    recordMovement,
    stockIn,
    stockOut,
    adjustStock,
    returnStock,
    markDamaged,
    getMovementsByDateRange,
    getMovementsByType,
    getMovementsByProject,
    getRecentMovements,
    movementTypes: MOVEMENT_TYPES,
    movementReasons: MOVEMENT_REASONS,
  };
}

export function useProjectAllocations(projectId) {
  const { movements, loading, error, refresh } = useStockMovements();

  const allocations = movements.filter(
    (m) => m.project_id === projectId && m.type === 'out'
  );

  const totalAllocated = allocations.reduce((sum, m) => sum + m.quantity, 0);

  const allocationsByItem = {};
  allocations.forEach((m) => {
    const itemId = m.inventory_id;
    if (!allocationsByItem[itemId]) {
      allocationsByItem[itemId] = {
        item: m.inventory,
        totalQuantity: 0,
        movements: [],
      };
    }
    allocationsByItem[itemId].totalQuantity += m.quantity;
    allocationsByItem[itemId].movements.push(m);
  });

  return {
    allocations,
    allocationsByItem: Object.values(allocationsByItem),
    totalAllocated,
    loading,
    error,
    refresh,
  };
}
