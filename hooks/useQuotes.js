import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useQuotes(dealId = null) {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchQuotes = async () => {
    try {
      console.log('[useQuotes] Fetching quotes...');

      let query = supabase
        .from('quotes')
        .select(`
          *,
          deal:deals(id, title, stage),
          supplier:suppliers(id, name, city, logo_url)
        `)
        .order('quote_date', { ascending: false });

      // Filter by deal if dealId provided
      if (dealId) {
        query = query.eq('deal_id', dealId);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        console.error('[useQuotes] Fetch error:', fetchError);
        setError(fetchError.message);
        return [];
      }

      console.log(`[useQuotes] Fetched ${data?.length || 0} quotes`);
      return data || [];
    } catch (err) {
      console.error('[useQuotes] Error:', err);
      setError(err.message);
      return [];
    }
  };

  const loadQuotes = async () => {
    setLoading(true);
    setError(null);
    const data = await fetchQuotes();
    setQuotes(data);
    setLoading(false);
  };

  const refresh = async () => {
    setRefreshing(true);
    setError(null);
    const data = await fetchQuotes();
    setQuotes(data);
    setRefreshing(false);
  };

  useEffect(() => {
    loadQuotes();
  }, [dealId]);

  // Create quote
  const createQuote = async (quoteData) => {
    try {
      console.log('[useQuotes] Creating quote...');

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
        .select(`
          *,
          deal:deals(id, title, stage),
          supplier:suppliers(id, name, city, logo_url)
        `)
        .single();

      if (insertError) {
        console.error('[useQuotes] Insert error:', insertError);
        throw insertError;
      }

      console.log('[useQuotes] Quote created:', data.id);
      await refresh();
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

      const { data, error: updateError } = await supabase
        .from('quotes')
        .update(updates)
        .eq('id', quoteId)
        .select(`
          *,
          deal:deals(id, title, stage),
          supplier:suppliers(id, name, city, logo_url)
        `)
        .single();

      if (updateError) {
        console.error('[useQuotes] Update error:', updateError);
        throw updateError;
      }

      console.log('[useQuotes] Quote updated');
      await refresh();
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

      const { error: deleteError } = await supabase
        .from('quotes')
        .delete()
        .eq('id', quoteId);

      if (deleteError) {
        console.error('[useQuotes] Delete error:', deleteError);
        throw deleteError;
      }

      console.log('[useQuotes] Quote deleted');
      await refresh();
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
  const getQuotesByStatus = (status) => {
    return quotes.filter(q => q.status === status);
  };

  // Get quotes by deal
  const getQuotesByDeal = (dealId) => {
    return quotes.filter(q => q.deal_id === dealId);
  };

  // Get quotes by supplier
  const getQuotesBySupplier = (supplierId) => {
    return quotes.filter(q => q.supplier_id === supplierId);
  };

  // Compare quotes for a deal
  const compareQuotes = (dealId) => {
    const dealQuotes = getQuotesByDeal(dealId);
    return dealQuotes.sort((a, b) => (a.total || 0) - (b.total || 0));
  };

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
