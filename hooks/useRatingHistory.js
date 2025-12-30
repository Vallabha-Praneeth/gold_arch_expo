import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RATING_HISTORY_KEY = 'rating_history';

export function useRatingHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(RATING_HISTORY_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Error loading rating history:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveHistory = async (newHistory) => {
    try {
      await AsyncStorage.setItem(RATING_HISTORY_KEY, JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch (err) {
      console.error('Error saving rating history:', err);
    }
  };

  const addRatingEntry = useCallback(async (supplierId, supplierName, rating, notes, previousRating = null) => {
    const entry = {
      id: `${Date.now()}_${supplierId}`,
      supplierId,
      supplierName,
      rating,
      previousRating,
      notes,
      timestamp: new Date().toISOString(),
      action: previousRating === null ? 'created' : previousRating !== rating ? 'updated' : 'notes_updated',
    };

    const newHistory = [entry, ...history];
    await saveHistory(newHistory);
    return entry;
  }, [history]);

  const getSupplierHistory = useCallback((supplierId) => {
    return history.filter(entry => entry.supplierId === supplierId);
  }, [history]);

  const getRecentHistory = useCallback((limit = 20) => {
    return history.slice(0, limit);
  }, [history]);

  const getRatingStats = useCallback((supplierId) => {
    const supplierHistory = getSupplierHistory(supplierId);
    if (supplierHistory.length === 0) return null;

    const ratings = supplierHistory.map(e => e.rating).filter(r => r > 0);
    const latestRating = supplierHistory[0]?.rating || 0;
    const firstRating = supplierHistory[supplierHistory.length - 1]?.rating || 0;
    const averageRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    const ratingTrend = latestRating - firstRating;

    return {
      totalChanges: supplierHistory.length,
      latestRating,
      firstRating,
      averageRating,
      ratingTrend,
      firstRated: supplierHistory[supplierHistory.length - 1]?.timestamp,
      lastUpdated: supplierHistory[0]?.timestamp,
    };
  }, [getSupplierHistory]);

  const deleteEntry = useCallback(async (entryId) => {
    const newHistory = history.filter(entry => entry.id !== entryId);
    await saveHistory(newHistory);
  }, [history]);

  const clearSupplierHistory = useCallback(async (supplierId) => {
    const newHistory = history.filter(entry => entry.supplierId !== supplierId);
    await saveHistory(newHistory);
  }, [history]);

  return {
    history,
    loading,
    addRatingEntry,
    getSupplierHistory,
    getRecentHistory,
    getRatingStats,
    deleteEntry,
    clearSupplierHistory,
    refresh: loadHistory,
  };
}

// Format timestamp for display
export function formatRatingDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 1) return 'Just now';
      return `${diffMins}m ago`;
    }
    return `${diffHours}h ago`;
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays}d ago`;
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }
}
