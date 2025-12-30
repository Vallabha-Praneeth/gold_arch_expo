
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);

  // In a real app, you'd fetch the user profile from Supabase here
  // For now, we'll just simulate a profile for development
  useEffect(() => {
    const mockProfile = {
      id: 'mock-user-id',
      full_name: 'Team Member',
      role: 'owner',
      avatar_url: null,
    };
    setProfile(mockProfile);
  }, []);

  const value = {
    profile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
