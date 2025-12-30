import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Get Supabase credentials with multiple fallbacks
const getSupabaseUrl = () => {
  return (
    process.env.EXPO_PUBLIC_SUPABASE_URL ||
    Constants.expoConfig?.extra?.supabaseUrl ||
    Constants.manifest?.extra?.supabaseUrl ||
    'https://oszfxrubmstdavcehhkn.supabase.co'
  );
};

const getSupabaseAnonKey = () => {
  return (
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
    Constants.expoConfig?.extra?.supabaseAnonKey ||
    Constants.manifest?.extra?.supabaseAnonKey ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zemZ4cnVibXN0ZGF2Y2VoaGtuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDgyOTMyNjAsImV4cCI6MjA2Mzg2OTI2MH0.LvoJ8P6KFisqI2D_VhQTSq6HAfJSbHAbB2xmPBfmgRY'
  );
};

const supabaseUrl = getSupabaseUrl();
const supabaseAnonKey = getSupabaseAnonKey();

// Validate credentials
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase credentials are missing. Please check your environment configuration.');
}

// Custom storage implementation using SecureStore for auth tokens with fallback
const ExpoSecureStoreAdapter = {
  getItem: async (key) => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.warn('SecureStore getItem error, falling back to AsyncStorage:', error.message);
      return await AsyncStorage.getItem(key);
    }
  },
  setItem: async (key, value) => {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.warn('SecureStore setItem error, falling back to AsyncStorage:', error.message);
      await AsyncStorage.setItem(key, value);
    }
  },
  removeItem: async (key) => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.warn('SecureStore removeItem error, falling back to AsyncStorage:', error.message);
      await AsyncStorage.removeItem(key);
    }
  },
};

// Create Supabase client with proper error handling
let supabase;
try {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: ExpoSecureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
} catch (error) {
  console.error('Failed to initialize Supabase client:', error);
  // Create a mock client that returns errors gracefully
  supabase = {
    from: () => ({
      select: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }),
      insert: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }),
      update: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }),
      delete: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }),
      eq: () => ({ select: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }) }),
    }),
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
    auth: {
      signInWithPassword: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }),
      signUp: () => Promise.resolve({ data: null, error: new Error('Supabase not initialized') }),
      signOut: () => Promise.resolve({ error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  };
}

export { supabase };
