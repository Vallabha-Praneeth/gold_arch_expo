import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

const QUOTES_CACHE_KEY = 'cached_quotes';

export function useQuotes(dealId = null) {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const getCacheKey = () => dealId ? `${QUOTES_CACHE_KEY}_${dealId}` : QUOTES_CACHE_KEY;

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(getCacheKey());
      if (cached) {
        setQuotes(JSON.parse(cached));
      }
    } catch (err) {
      console.error('[useQuotes] Cache load error:', err);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(getCacheKey(), JSON.stringify(data));
    } catch (err) {
      console.error('[useQuotes] Cache save error:', err);
    }
  };

  const fetchQuotes = useCallback(async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      console.log('[useQuotes] Fetching quotes...');

      // Use simple query to avoid join errors on missing tables
      let query = supabase
        .from('quotes')
        .select('*')
        .order('quote_date', { ascending: false });

      // Filter by deal if dealId provided
      if (dealId) {
        query = query.eq('deal_id', dealId);
      }

      const { data, error: fetchError } = await query;

      // Handle missing table error gracefully
      if (fetchError) {
        if (fetchError.code === 'PGRST205' || fetchError.message?.includes('Could not find')) {
          console.warn('[useQuotes] Table not found, using local storage');
          await loadFromCache();
          return;
        }
        throw fetchError;
      }

      console.log(`[useQuotes] Fetched ${data?.length || 0} quotes`);
      const quotesData = data || [];
      setQuotes(quotesData);
      await saveToCache(quotesData);
    } catch (err) {
      console.error('[useQuotes] Fetch error:', err);
      setError(err.message);
      await loadFromCache();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dealId]);

  useEffect(() => {
    loadFromCache().then(() => fetchQuotes());
  }, [fetchQuotes]);

  const refresh = () => fetchQuotes(true);

  // Create quote
  const createQuote = async (quoteData) => {
    try {
      console.log('[useQuotes] Creating quote...');

      const newQuote = {
        id: `local_${Date.now()}`,
        deal_id: quoteData.deal_id,
        supplier_id: quoteData.supplier_id,
        quote_number: quoteData.quote_number,
        quote_date: quoteData.quote_date || new Date().toISOString().split('T')[0],
        valid_until: quoteData.valid_until,
        items: quoteData.items || [],
        subtotal: quoteData.subtotal || 0,
        tax: quoteData.tax || 0,
        total: quoteData.total || 0,
        currency: quoteData.currency || 'USD',
        status: quoteData.status || 'pending',
        notes: quoteData.notes,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error: insertError } = await supabase
        .from('quotes')
        .insert([{
          deal_id: quoteData.deal_id,
          supplier_id: quoteData.supplier_id,
          quote_number: quoteData.quote_number,
          quote_date: quoteData.quote_date || new Date().toISOString().split('T')[0],
          valid_until: quoteData.valid_until,
          items: quoteData.items || [],
          subtotal: quoteData.subtotal || 0,
          tax: quoteData.tax || 0,
          total: quoteData.total || 0,
          currency: quoteData.currency || 'USD',
          status: quoteData.status || 'pending',
          notes: quoteData.notes,
        }])
        .select('*')
        .single();

      // Handle missing table or RLS error - save locally
      if (insertError) {
        if (insertError.code === 'PGRST205' || insertError.code === '42501' || insertError.message?.includes('Could not find')) {
          console.warn('[useQuotes] Saving locally');
          const updatedQuotes = [newQuote, ...quotes];
          setQuotes(updatedQuotes);
          await saveToCache(updatedQuotes);
          return { success: true, data: newQuote, local: true };
        }
        console.error('[useQuotes] Insert error:', insertError);
        throw insertError;
      }

      console.log('[useQuotes] Quote created:', data.id);
      setQuotes((prev) => [data, ...prev]);
      await saveToCache([data, ...quotes]);
      return { success: true, data };
    } catch (err) {
      console.error('[useQuotes] Create error:', err);
      return { success: false, error: err.message };
    }
  };

  // Update quote
  const updateQuote = async (quoteId, updates) => {
    try {
      console.log('[useQuotes] Updating quote:', quoteId);

      // Handle local items
      if (String(quoteId).startsWith('local_')) {
        const updatedQuotes = quotes.map((quote) =>
          quote.id === quoteId ? { ...quote, ...updates, updated_at: new Date().toISOString() } : quote
        );
        setQuotes(updatedQuotes);
        await saveToCache(updatedQuotes);
        return { success: true, local: true };
      }

      const { data, error: updateError } = await supabase
        .from('quotes')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', quoteId)
        .select('*')
        .single();

      // Handle missing table or RLS error - update locally
      if (updateError) {
        if (updateError.code === 'PGRST205' || updateError.code === '42501' || updateError.message?.includes('Could not find')) {
          const updatedQuotes = quotes.map((quote) =>
            quote.id === quoteId ? { ...quote, ...updates, updated_at: new Date().toISOString() } : quote
          );
          setQuotes(updatedQuotes);
          await saveToCache(updatedQuotes);
          return { success: true, local: true };
        }
        console.error('[useQuotes] Update error:', updateError);
        throw updateError;
      }

      console.log('[useQuotes] Quote updated');
      setQuotes((prev) => prev.map((quote) => (quote.id === quoteId ? data : quote)));
      return { success: true, data };
    } catch (err) {
      console.error('[useQuotes] Update error:', err);
      return { success: false, error: err.message };
    }
  };

  // Delete quote
  const deleteQuote = async (quoteId) => {
    try {
      console.log('[useQuotes] Deleting quote:', quoteId);

      // Handle local items
      if (String(quoteId).startsWith('local_')) {
        const updatedQuotes = quotes.filter((quote) => quote.id !== quoteId);
        setQuotes(updatedQuotes);
        await saveToCache(updatedQuotes);
        return { success: true, local: true };
      }

      const { error: deleteError } = await supabase
        .from('quotes')
        .delete()
        .eq('id', quoteId);

      // Handle missing table or RLS error - delete locally
      if (deleteError) {
        if (deleteError.code === 'PGRST205' || deleteError.code === '42501' || deleteError.message?.includes('Could not find')) {
          const updatedQuotes = quotes.filter((quote) => quote.id !== quoteId);
          setQuotes(updatedQuotes);
          await saveToCache(updatedQuotes);
          return { success: true, local: true };
        }
        console.error('[useQuotes] Delete error:', deleteError);
        throw deleteError;
      }

      console.log('[useQuotes] Quote deleted');
      setQuotes((prev) => prev.filter((quote) => quote.id !== quoteId));
      return { success: true };
    } catch (err) {
      console.error('[useQuotes] Delete error:', err);
      return { success: false, error: err.message };
    }
  };

  // Accept quote
  const acceptQuote = async (quoteId) => {
    return await updateQuote(quoteId, { status: 'accepted' });
  };

  // Reject quote
  const rejectQuote = async (quoteId, reason = null) => {
    const updates = { status: 'rejected' };
    if (reason) {
      updates.notes = reason;
    }
    return await updateQuote(quoteId, updates);
  };

  // Get quotes by status
  const getQuotesByStatus = useCallback((status) => {
    return quotes.filter(q => q.status === status);
  }, [quotes]);

  // Get quotes by deal
  const getQuotesByDeal = useCallback((dealId) => {
    return quotes.filter(q => q.deal_id === dealId);
  }, [quotes]);

  // Get quotes by supplier
  const getQuotesBySupplier = useCallback((supplierId) => {
    return quotes.filter(q => q.supplier_id === supplierId);
  }, [quotes]);

  // Compare quotes for a deal
  const compareQuotes = useCallback((dealId) => {
    const dealQuotes = getQuotesByDeal(dealId);
    return dealQuotes.sort((a, b) => (a.total || 0) - (b.total || 0));
  }, [getQuotesByDeal]);

  // Calculate metrics
  const metrics = {
    total: quotes.length,
    pending: getQuotesByStatus('pending').length,
    accepted: getQuotesByStatus('accepted').length,
    rejected: getQuotesByStatus('rejected').length,
    totalValue: quotes.reduce((sum, q) => sum + (q.total || 0), 0),
    averageValue: quotes.length > 0
      ? quotes.reduce((sum, q) => sum + (q.total || 0), 0) / quotes.length
      : 0,
  };

  return {
    quotes,
    loading,
    refreshing,
    error,
    refresh,
    createQuote,
    updateQuote,
    deleteQuote,
    acceptQuote,
    rejectQuote,
    getQuotesByStatus,
    getQuotesByDeal,
    getQuotesBySupplier,
    compareQuotes,
    metrics,
  };
}
