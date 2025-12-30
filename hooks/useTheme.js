import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = 'app_theme';

// Light theme colors
const lightColors = {
  // Backgrounds
  background: '#f8f9fa',
  surface: '#ffffff',
  surfaceSecondary: '#f0f0f0',

  // Text
  text: '#1a1a1a',
  textSecondary: '#666666',
  textTertiary: '#999999',
  textInverse: '#ffffff',

  // Primary
  primary: '#007AFF',
  primaryLight: '#007AFF15',
  primaryMedium: '#007AFF30',

  // Status colors
  success: '#34C759',
  successLight: '#34C75915',
  warning: '#FF9500',
  warningLight: '#FF950015',
  error: '#FF3B30',
  errorLight: '#FF3B3015',

  // Borders
  border: '#e9ecef',
  borderLight: '#f0f0f0',

  // Shadows
  shadow: '#000000',

  // Specific UI elements
  cardBackground: '#ffffff',
  inputBackground: '#ffffff',
  inputBorder: '#e9ecef',
  placeholder: '#999999',
  icon: '#666666',
  iconActive: '#007AFF',

  // Navigation
  tabBar: '#ffffff',
  tabBarBorder: '#e9ecef',

  // Skeleton loading
  skeleton: '#e9ecef',
  skeletonHighlight: '#f5f5f5',

  // Badges
  badgeBackground: '#FF3B30',
  badgeText: '#ffffff',
};

// Dark theme colors
const darkColors = {
  // Backgrounds
  background: '#000000',
  surface: '#1c1c1e',
  surfaceSecondary: '#2c2c2e',

  // Text
  text: '#ffffff',
  textSecondary: '#ababab',
  textTertiary: '#8e8e93',
  textInverse: '#000000',

  // Primary
  primary: '#0A84FF',
  primaryLight: '#0A84FF20',
  primaryMedium: '#0A84FF40',

  // Status colors
  success: '#30D158',
  successLight: '#30D15820',
  warning: '#FF9F0A',
  warningLight: '#FF9F0A20',
  error: '#FF453A',
  errorLight: '#FF453A20',

  // Borders
  border: '#38383a',
  borderLight: '#2c2c2e',

  // Shadows
  shadow: '#000000',

  // Specific UI elements
  cardBackground: '#1c1c1e',
  inputBackground: '#2c2c2e',
  inputBorder: '#38383a',
  placeholder: '#8e8e93',
  icon: '#8e8e93',
  iconActive: '#0A84FF',

  // Navigation
  tabBar: '#1c1c1e',
  tabBarBorder: '#38383a',

  // Skeleton loading
  skeleton: '#2c2c2e',
  skeletonHighlight: '#3a3a3c',

  // Badges
  badgeBackground: '#FF453A',
  badgeText: '#ffffff',
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system'); // 'light', 'dark', 'system'
  const [isLoading, setIsLoading] = useState(true);

  // Load saved theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved) {
        setThemeMode(saved);
      }
    } catch (err) {
      console.error('Error loading theme:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const saveThemePreference = async (mode) => {
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
      setThemeMode(mode);
    } catch (err) {
      console.error('Error saving theme:', err);
    }
  };

  // Determine actual theme based on mode
  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);

  const colors = isDark ? darkColors : lightColors;

  const theme = useMemo(() => ({
    isDark,
    colors,
    themeMode,
    setTheme: saveThemePreference,
  }), [isDark, colors, themeMode]);

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    // Return default light theme if provider not found
    return {
      isDark: false,
      colors: lightColors,
      themeMode: 'light',
      setTheme: () => {},
    };
  }
  return context;
}

// Helper hook for creating themed styles
export function useThemedStyles(styleCreator) {
  const { colors, isDark } = useTheme();
  return useMemo(() => styleCreator(colors, isDark), [colors, isDark, styleCreator]);
}

// Export color palettes for reference
export { lightColors, darkColors };
