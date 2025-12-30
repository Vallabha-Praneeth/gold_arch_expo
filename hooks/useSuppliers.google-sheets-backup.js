import { useState, useEffect, useMemo, useCallback } from 'react';
import suppliersData from '../data/suppliers.json';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your live Sheets JSON API
const API_URL =
  'https://script.google.com/macros/s/AKfycbxkqZdEHREhS5BkdaMGwh1BZcxXf06nyvaicR7FjG4YDIGmEkIcMT6MFI6_6abK_wj2/exec';

// Cache keys - increment version to clear old cache
const CACHE_VERSION = 'v3';
const CACHE_KEY = `goldarch_suppliers_cache_${CACHE_VERSION}`;
const CACHE_TIME_KEY = `goldarch_suppliers_cache_time_${CACHE_VERSION}`;
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

// Debug logging helper
const DEBUG = __DEV__;
const log = (...args) => {
  if (DEBUG) console.log('[useSuppliers]', ...args);
};

// Extract city from address string
const extractCityFromAddress = (address) => {
  if (!address) return null;
  // Try to extract city from address - usually after first comma or before "China"
  const parts = address.split(',');
  if (parts.length >= 2) {
    // Return second-to-last part (usually city) or second part
    const cityPart = parts.length > 2 ? parts[parts.length - 3] : parts[1];
    return cityPart?.trim() || null;
  }
  return null;
};

// Clean catalog URL - remove error values
const cleanCatalogUrl = (url) => {
  if (!url) return null;
  if (url === '#ERROR!' || url === '#REF!' || url === '#N/A' || url.startsWith('#')) return null;
  if (!url.startsWith('http')) return null;
  return url;
};

// Normalize supplier data to handle different field names from API and local JSON
const normalizeSupplier = (supplier) => {
  if (!supplier || typeof supplier !== 'object') return null;

  try {
    // Handle both local JSON format and API format
    // For API: Company Name, for local JSON: name
    const name = supplier.name || supplier['Company Name'] || supplier.company_name || supplier.companyName;

    // Use sourceSheet (original Google Sheet tab name) as primary category
    // This preserves the original sheet organization
    const category = supplier.category || supplier.sourceSheet || 'Uncategorized';

    // Get address and extract city from it if city not provided
    const address = supplier.address || supplier['Company address'] || null;
    const city = supplier.city || supplier.location || extractCityFromAddress(address);

    // Get catalog URL and clean it
    const rawCatalogUrl = supplier.catalogUrl || supplier.catalog_url || supplier['Cataloge URL'] || supplier.catalog;
    const catalogUrl = cleanCatalogUrl(rawCatalogUrl);

    // Skip if no name (invalid entry)
    if (!name || name.trim() === '') {
      log('Skipping supplier with no name:', supplier);
      return null;
    }

    return {
      id: supplier.id || supplier._id || supplier.supplier_id || `supplier_${name.replace(/\s+/g, '_').slice(0, 20)}_${String(Math.random()).slice(2, 8)}`,
      name: name.trim(),
      category: category,
      contactPerson: supplier.contactPerson || supplier['Contact Person'] || supplier.contact_person || supplier.contact || null,
      phone: supplier.phone || supplier['Contact Number'] || supplier.telephone || supplier.tel || null,
      email: supplier.email || supplier['E-mail'] || supplier.mail || null,
      website: supplier.website || supplier.Website || supplier.url || supplier.web || null,
      address: address,
      city: city,
      products: supplier.products || supplier.product || supplier['Type of business'] || null,
      catalogTitle: supplier.catalogTitle || supplier.catalog_title || supplier.Cataloge || null,
      catalogUrl: catalogUrl,
      comments: supplier.comments || supplier.Comments || supplier.notes || supplier.comment || null,
    };
  } catch (e) {
    log('Error normalizing supplier:', e, supplier);
    return null;
  }
};

// Clear old cache versions
const clearOldCache = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const oldCacheKeys = keys.filter(
      (k) => k.startsWith('goldarch_suppliers_cache') && !k.includes(CACHE_VERSION)
    );
    if (oldCacheKeys.length > 0) {
      log('Clearing old cache keys:', oldCacheKeys);
      await AsyncStorage.multiRemove(oldCacheKeys);
    }
  } catch (e) {
    log('Error clearing old cache:', e);
  }
};

export function useSuppliers() {
  // Validate and set initial local data
  const getValidLocalData = () => {
    try {
      if (Array.isArray(suppliersData) && suppliersData.length > 0) {
        log('Local JSON loaded:', suppliersData.length, 'suppliers');
        log('Sample local supplier:', JSON.stringify(suppliersData[0], null, 2));
        return suppliersData.map(normalizeSupplier).filter(Boolean);
      }
    } catch (e) {
      log('Error loading local data:', e);
    }
    return [];
  };

  const [suppliers, setSuppliers] = useState(getValidLocalData);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchRemote = useCallback(async () => {
    log('Fetching from API:', API_URL);

    const res = await fetch(API_URL, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });

    log('API Response status:', res.status);

    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    log('API Response type:', typeof data, Array.isArray(data) ? `array[${data.length}]` : '');

    if (!Array.isArray(data)) {
      log('API did not return array, got:', typeof data, data);
      throw new Error('API did not return an array');
    }

    if (data.length === 0) {
      throw new Error('API returned empty data');
    }

    log('Sample API supplier:', JSON.stringify(data[0], null, 2));

    // Normalize all suppliers
    const normalized = data.map(normalizeSupplier).filter(Boolean);
    log('Normalized suppliers:', normalized.length);

    return normalized;
  }, []);

  // Initial load
  useEffect(() => {
    let isMounted = true;

    (async () => {
      setLoading(true);
      setError(null);

      // Clear old cache versions first
      await clearOldCache();

      try {
        // 1) Check cache
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        const cachedTime = await AsyncStorage.getItem(CACHE_TIME_KEY);

        log('Cache check - has cached:', !!cached, 'has time:', !!cachedTime);

        if (cached && cachedTime) {
          try {
            const age = Date.now() - Number(cachedTime);
            const parsedCache = JSON.parse(cached);

            log('Cache age:', Math.round(age / 1000 / 60), 'minutes');
            log('Cache data length:', Array.isArray(parsedCache) ? parsedCache.length : 'not array');

            if (age < MAX_CACHE_AGE_MS && Array.isArray(parsedCache) && parsedCache.length > 0) {
              if (isMounted) {
                setSuppliers(parsedCache);
                setLoading(false);
              }
              log('Using cached data');
            }
          } catch (parseError) {
            log('Cache parse error:', parseError);
            await AsyncStorage.removeItem(CACHE_KEY);
            await AsyncStorage.removeItem(CACHE_TIME_KEY);
          }
        }

        // 2) Try to fetch remote
        try {
          const remote = await fetchRemote();
          if (isMounted && remote && remote.length > 0) {
            setSuppliers(remote);
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(remote));
            await AsyncStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
            log('Updated with remote data');
          }
        } catch (fetchError) {
          log('Fetch error:', fetchError.message);
          if (isMounted) {
            setError(fetchError.message);
          }
        }
      } catch (e) {
        log('General error:', e.message);
        if (isMounted) {
          setError(e.message || 'Unknown error');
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
      const remote = await fetchRemote();
      if (remote && remote.length > 0) {
        setSuppliers(remote);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(remote));
        await AsyncStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
      }
    } catch (e) {
      log('Refresh error:', e.message);
      setError(e.message || 'Refresh failed');
    } finally {
      setRefreshing(false);
    }
  }, [fetchRemote]);

  // Clear cache utility
  const clearCache = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(CACHE_KEY);
      await AsyncStorage.removeItem(CACHE_TIME_KEY);
      log('Cache cleared');
      // Reset to local data
      setSuppliers(getValidLocalData());
    } catch (e) {
      log('Clear cache error:', e);
    }
  }, []);

  // Categories computation with defensive coding
  const categories = useMemo(() => {
    try {
      if (!Array.isArray(suppliers) || suppliers.length === 0) {
        log('No suppliers for categories');
        return [];
      }

      const categoryMap = {};
      suppliers.forEach((supplier) => {
        if (!supplier) return;
        const cat = (supplier.category || 'Uncategorized').trim();
        if (!categoryMap[cat]) {
          categoryMap[cat] = 0;
        }
        categoryMap[cat]++;
      });

      const result = Object.entries(categoryMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);

      log('Categories computed:', result.length, result.map(c => `${c.name}(${c.count})`).join(', '));
      return result;
    } catch (e) {
      log('Categories error:', e);
      return [];
    }
  }, [suppliers]);

  const getById = useCallback((id) => {
    if (!id || !Array.isArray(suppliers)) return null;
    return suppliers.find((s) => s && String(s.id) === String(id)) || null;
  }, [suppliers]);

  const getByCategory = useCallback((category) => {
    if (!category || !Array.isArray(suppliers)) return [];
    return suppliers.filter(
      (s) => s && s.category?.toLowerCase() === category.toLowerCase()
    );
  }, [suppliers]);

  const search = useCallback((query) => {
    if (!Array.isArray(suppliers)) return [];
    if (!query || query.trim() === '') return suppliers;

    const lowerQuery = query.toLowerCase();
    return suppliers.filter(
      (s) =>
        s &&
        (s.name?.toLowerCase().includes(lowerQuery) ||
          s.category?.toLowerCase().includes(lowerQuery) ||
          s.city?.toLowerCase().includes(lowerQuery) ||
          s.products?.toLowerCase().includes(lowerQuery))
    );
  }, [suppliers]);

  const searchInCategory = useCallback((category, query) => {
    const categorySuppliers = getByCategory(category);
    if (!query || query.trim() === '') return categorySuppliers;

    const lowerQuery = query.toLowerCase();
    return categorySuppliers.filter(
      (s) => s && s.name?.toLowerCase().includes(lowerQuery)
    );
  }, [getByCategory]);

  // Debug log on suppliers change
  useEffect(() => {
    log('Suppliers state updated:', suppliers.length, 'items');
    if (suppliers.length > 0) {
      log('First supplier:', JSON.stringify(suppliers[0], null, 2));
    }
  }, [suppliers]);

  return {
    suppliers,
    categories,
    loading,
    getById,
    getByCategory,
    search,
    searchInCategory,
    refreshing,
    refresh,
    error,
    clearCache, // Added for debugging
  };
}
