import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_PROFILE_KEY = 'goldarch_user_profile';

// User roles
export const USER_ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MANAGER: 'manager',
  PROCUREMENT: 'procurement',
  VIEWER: 'viewer',
};

// Role permissions
export const ROLE_PERMISSIONS = {
  [USER_ROLES.OWNER]: {
    canManageTeam: true,
    canManageSettings: true,
    canDeleteData: true,
    canExport: true,
    canCreateDeals: true,
    canEditDeals: true,
    canCreateProjects: true,
    canEditProjects: true,
    canManageSuppliers: true,
    canManageQuotes: true,
    canViewAnalytics: true,
  },
  [USER_ROLES.ADMIN]: {
    canManageTeam: true,
    canManageSettings: true,
    canDeleteData: true,
    canExport: true,
    canCreateDeals: true,
    canEditDeals: true,
    canCreateProjects: true,
    canEditProjects: true,
    canManageSuppliers: true,
    canManageQuotes: true,
    canViewAnalytics: true,
  },
  [USER_ROLES.MANAGER]: {
    canManageTeam: false,
    canManageSettings: false,
    canDeleteData: false,
    canExport: true,
    canCreateDeals: true,
    canEditDeals: true,
    canCreateProjects: true,
    canEditProjects: true,
    canManageSuppliers: true,
    canManageQuotes: true,
    canViewAnalytics: true,
  },
  [USER_ROLES.PROCUREMENT]: {
    canManageTeam: false,
    canManageSettings: false,
    canDeleteData: false,
    canExport: false,
    canCreateDeals: true,
    canEditDeals: true,
    canCreateProjects: false,
    canEditProjects: false,
    canManageSuppliers: true,
    canManageQuotes: true,
    canViewAnalytics: false,
  },
  [USER_ROLES.VIEWER]: {
    canManageTeam: false,
    canManageSettings: false,
    canDeleteData: false,
    canExport: false,
    canCreateDeals: false,
    canEditDeals: false,
    canCreateProjects: false,
    canEditProjects: false,
    canManageSuppliers: false,
    canManageQuotes: false,
    canViewAnalytics: false,
  },
};

// Auth context
const AuthContext = createContext(null);

export function useAuth() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Load cached profile
  const loadCachedProfile = async () => {
    try {
      const cached = await AsyncStorage.getItem(USER_PROFILE_KEY);
      if (cached) {
        setProfile(JSON.parse(cached));
      }
    } catch (error) {
      console.error('Error loading cached profile:', error);
    }
  };

  // Fetch user profile from database
  const fetchProfile = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setProfile(data);
        await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(data));
      }

      return data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }, []);

  // Create profile for new user
  const createProfile = async (userId, userData) => {
    try {
      const profileData = {
        id: userId,
        email: userData.email,
        full_name: userData.fullName || userData.email.split('@')[0],
        role: USER_ROLES.VIEWER, // Default role for new users
        avatar_url: null,
        phone: null,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('profiles')
        .insert([profileData])
        .select()
        .single();

      if (error) throw error;

      setProfile(data);
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(data));

      return { success: true, data };
    } catch (error) {
      console.error('Error creating profile:', error);
      return { success: false, error };
    }
  };

  // Initialize auth state
  useEffect(() => {
    loadCachedProfile();

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        fetchProfile(session.user.id);
      }

      setLoading(false);
      setInitialized(true);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (event === 'SIGNED_IN' && session?.user) {
          const existingProfile = await fetchProfile(session.user.id);
          if (!existingProfile) {
            await createProfile(session.user.id, {
              email: session.user.email,
            });
          }
        }

        if (event === 'SIGNED_OUT') {
          setProfile(null);
          await AsyncStorage.removeItem(USER_PROFILE_KEY);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  // Sign up with email and password
  const signUp = async (email, password, fullName) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;

      if (data.user) {
        await createProfile(data.user.id, { email, fullName });
      }

      return { success: true, data };
    } catch (error) {
      console.error('Sign up error:', error);
      Alert.alert('Sign Up Failed', error.message);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      return { success: true, data };
    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert('Sign In Failed', error.message);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setUser(null);
      setProfile(null);
      setSession(null);
      await AsyncStorage.removeItem(USER_PROFILE_KEY);

      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      Alert.alert('Sign Out Failed', error.message);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'goldarch://reset-password',
      });

      if (error) throw error;

      Alert.alert(
        'Check Your Email',
        'A password reset link has been sent to your email address.'
      );

      return { success: true };
    } catch (error) {
      console.error('Reset password error:', error);
      Alert.alert('Reset Failed', error.message);
      return { success: false, error };
    }
  };

  // Update password
  const updatePassword = async (newPassword) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      Alert.alert('Success', 'Password updated successfully');
      return { success: true };
    } catch (error) {
      console.error('Update password error:', error);
      Alert.alert('Update Failed', error.message);
      return { success: false, error };
    }
  };

  // Update profile
  const updateProfile = async (updates) => {
    if (!user) return { success: false, error: 'Not authenticated' };

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;

      setProfile(data);
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(data));

      return { success: true, data };
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Update Failed', error.message);
      return { success: false, error };
    }
  };

  // Check permission
  const hasPermission = (permission) => {
    if (!profile) return false;
    const rolePermissions = ROLE_PERMISSIONS[profile.role];
    return rolePermissions?.[permission] ?? false;
  };

  // Check if user is authenticated
  const isAuthenticated = !!user && !!session;

  // Get role display name
  const getRoleDisplayName = (role) => {
    const names = {
      [USER_ROLES.OWNER]: 'Owner',
      [USER_ROLES.ADMIN]: 'Administrator',
      [USER_ROLES.MANAGER]: 'Manager',
      [USER_ROLES.PROCUREMENT]: 'Procurement',
      [USER_ROLES.VIEWER]: 'Viewer',
    };
    return names[role] || role;
  };

  return {
    user,
    profile,
    session,
    loading,
    initialized,
    isAuthenticated,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    fetchProfile,
    hasPermission,
    getRoleDisplayName,
    USER_ROLES,
    ROLE_PERMISSIONS,
  };
}

// Auth provider component
export function AuthProvider({ children }) {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
