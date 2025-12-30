import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import suppliersData from '../data/suppliers.json'; // Fallback

// Cache keys
const CACHE_VERSION = 'v4_supabase';
const CACHE_KEY = `goldarch_suppliers_cache_${CACHE_VERSION}`;
const CACHE_TIME_KEY = `goldarch_suppliers_cache_time_${CACHE_VERSION}`;
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

const DEBUG = __DEV__;
const log = (...args) => {
  if (DEBUG) console.log('[useSuppliers]', ...args);
};

// Normalize local JSON fallback data
const normalizeLocalSupplier = (supplier) => {
  if (!supplier?.name) return null;
  return {
    id: supplier.id || `local_${supplier.name.replace(/\s+/g, '_')}`,
    name: supplier.name,
    category: supplier.category || 'Uncategorized',
    contactPerson: supplier.contactPerson,
    phone: supplier.phone,
    email: supplier.email,
    website: supplier.website,
    address: supplier.address,
    city: supplier.city,
    products: supplier.products,
    catalogTitle: supplier.catalogTitle,
    catalogUrl: supplier.catalogUrl,
    comments: supplier.comments,
  };
};

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchFromSupabase = useCallback(async () => {
    log('Fetching from Supabase...');

    const { data, error } = await supabase
      .from('suppliers')
      .select(`
        *,
        category:categories(id, name, slug, icon_name, icon_type, icon_color)
      `)
      .order('name');

    if (error) {
      log('Supabase error:', error);
      throw error;
    }

    // Transform to match existing format
    const normalized = data.map(s => ({
      id: s.id,
      name: s.name,
      category: s.category?.name || 'Uncategorized',
      contactPerson: s.contact_person,
      phone: s.phone,
      email: s.email,
      website: s.website,
      address: s.address,
      city: s.city,
      products: s.products,
      catalogTitle: s.catalog_title,
      catalogUrl: s.catalog_url,
      comments: s.comments,
      price: s.price,
      moq: s.moq,
      exportNotes: s.export_notes,
      // New fields
      logoUrl: s.logo_url,
      verified: s.verified,
      featured: s.featured,
      ownerRating: s.owner_rating,
      ownerRatingNotes: s.owner_rating_notes,
      externalRating: s.external_rating,
    }));

    log('Fetched from Supabase:', normalized.length, 'suppliers');
    return normalized;
  }, []);

  // Initial load
  useEffect(() => {
    let isMounted = true;

    (async () => {
      setLoading(true);
      setError(null);

      try {
        // 1) Try cache first
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        const cachedTime = await AsyncStorage.getItem(CACHE_TIME_KEY);

        if (cached && cachedTime) {
          const age = Date.now() - Number(cachedTime);
          if (age < MAX_CACHE_AGE_MS) {
            const parsedCache = JSON.parse(cached);
            if (isMounted && Array.isArray(parsedCache) && parsedCache.length > 0) {
              setSuppliers(parsedCache);
              setLoading(false);
              log('Using cached data:', parsedCache.length);
            }
          }
        }

        // 2) Fetch from Supabase
        const remote = await fetchFromSupabase();
        if (isMounted && remote && remote.length > 0) {
          setSuppliers(remote);
          await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(remote));
          await AsyncStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
          log('Updated with Supabase data');
        }
      } catch (e) {
        log('Error:', e.message);
        if (isMounted) {
          setError(e.message);

          // Fallback to local JSON if Supabase fails
          if (suppliers.length === 0) {
            const localData = suppliersData.map(normalizeLocalSupplier).filter(Boolean);
            setSuppliers(localData);
            log('Using local JSON fallback:', localData.length);
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  // Manual refresh
  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const remote = await fetchFromSupabase();
      if (remote && remote.length > 0) {
        setSuppliers(remote);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(remote));
        await AsyncStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
        log('Refreshed data');
      }
    } catch (e) {
      log('Refresh error:', e.message);
      setError(e.message);
    } finally {
      setRefreshing(false);
    }
  }, [fetchFromSupabase]);

  // Categories computation
  const categories = useMemo(() => {
    if (!Array.isArray(suppliers) || suppliers.length === 0) return [];

    const categoryMap = {};
    suppliers.forEach((supplier) => {
      const cat = (supplier.category || 'Uncategorized').trim();
      if (!categoryMap[cat]) {
        categoryMap[cat] = 0;
      }
      categoryMap[cat]++;
    });

    return Object.entries(categoryMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [suppliers]);

  const getById = useCallback((id) => {
    return suppliers.find((s) => String(s.id) === String(id)) || null;
  }, [suppliers]);

  const getByCategory = useCallback((category) => {
    return suppliers.filter(
      (s) => s.category?.toLowerCase() === category.toLowerCase()
    );
  }, [suppliers]);

  const search = useCallback((query) => {
    if (!query || query.trim() === '') return suppliers;

    const lowerQuery = query.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.name?.toLowerCase().includes(lowerQuery) ||
        s.category?.toLowerCase().includes(lowerQuery) ||
        s.city?.toLowerCase().includes(lowerQuery) ||
        s.products?.toLowerCase().includes(lowerQuery)
    );
  }, [suppliers]);

  const searchInCategory = useCallback((category, query) => {
    const categorySuppliers = getByCategory(category);
    if (!query || query.trim() === '') return categorySuppliers;

    const lowerQuery = query.toLowerCase();
    return categorySuppliers.filter(
      (s) => s.name?.toLowerCase().includes(lowerQuery)
    );
  }, [getByCategory]);

  return {
    suppliers,
    categories,
    loading,
    refreshing,
    error,
    getById,
    getByCategory,
    search,
    searchInCategory,
    refresh,
  };
}
