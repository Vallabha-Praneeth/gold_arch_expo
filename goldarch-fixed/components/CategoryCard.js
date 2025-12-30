import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';

// Icons for categories - supports both API sourceSheet names and local JSON categories
const CATEGORY_ICONS = {
  // API sourceSheet names (from Google Sheets tabs)
  'cantonfair': { name: 'store', type: 'MaterialCommunityIcons', color: '#FF9800' },
  'canton fair': { name: 'store', type: 'MaterialCommunityIcons', color: '#FF9800' },
  'personalpreferences': { name: 'heart', type: 'FontAwesome5', color: '#E91E63' },
  'personal preferences': { name: 'heart', type: 'FontAwesome5', color: '#E91E63' },
  'personal preference': { name: 'heart', type: 'FontAwesome5', color: '#E91E63' },
  'maindoors': { name: 'door-closed', type: 'FontAwesome5', color: '#795548' },
  'main doors': { name: 'door-closed', type: 'FontAwesome5', color: '#795548' },
  'doors': { name: 'door-closed', type: 'FontAwesome5', color: '#795548' },
  'kitchenwardrobecabinets': { name: 'countertop', type: 'MaterialCommunityIcons', color: '#607D8B' },
  'kitchen wardrobe cabinets': { name: 'countertop', type: 'MaterialCommunityIcons', color: '#607D8B' },
  'kitchen_wardrobe cabinets': { name: 'countertop', type: 'MaterialCommunityIcons', color: '#607D8B' },
  'kitchen': { name: 'countertop', type: 'MaterialCommunityIcons', color: '#607D8B' },
  'cabinets': { name: 'countertop', type: 'MaterialCommunityIcons', color: '#607D8B' },
  'ledlighting': { name: 'lightbulb-on', type: 'MaterialCommunityIcons', color: '#FFC107' },
  'led lighting': { name: 'lightbulb-on', type: 'MaterialCommunityIcons', color: '#FFC107' },
  'lighting': { name: 'lightbulb-on', type: 'MaterialCommunityIcons', color: '#FFC107' },
  'doorandwallpanels': { name: 'door', type: 'MaterialCommunityIcons', color: '#8B4513' },
  'door and wall panels': { name: 'door', type: 'MaterialCommunityIcons', color: '#8B4513' },
  'wall panels': { name: 'wall', type: 'MaterialCommunityIcons', color: '#8B4513' },
  'panels': { name: 'wall', type: 'MaterialCommunityIcons', color: '#8B4513' },

  // Additional common categories
  'sanitary': { name: 'toilet', type: 'MaterialCommunityIcons', color: '#2196F3' },
  'bathroom': { name: 'toilet', type: 'MaterialCommunityIcons', color: '#2196F3' },
  'tiles': { name: 'square', type: 'FontAwesome5', color: '#9C27B0' },
  'flooring': { name: 'square', type: 'FontAwesome5', color: '#9C27B0' },
  'furniture': { name: 'chair-rolling', type: 'MaterialCommunityIcons', color: '#4CAF50' },
  'hardware': { name: 'hammer-wrench', type: 'MaterialCommunityIcons', color: '#455A64' },
  'electrical': { name: 'flash', type: 'Ionicons', color: '#FF5722' },
  'plumbing': { name: 'water', type: 'MaterialCommunityIcons', color: '#00BCD4' },
};

const DEFAULT_ICON = { name: 'business', type: 'Ionicons', color: '#607D8B' };

function getCategoryIcon(categoryName) {
  if (!categoryName) return DEFAULT_ICON;

  // Normalize: lowercase and remove spaces/underscores for matching
  const lowerName = categoryName.toLowerCase().trim();
  const normalizedName = lowerName.replace(/[\s_-]+/g, '');

  // Try exact match first
  if (CATEGORY_ICONS[lowerName]) {
    return CATEGORY_ICONS[lowerName];
  }

  // Try normalized match (no spaces)
  if (CATEGORY_ICONS[normalizedName]) {
    return CATEGORY_ICONS[normalizedName];
  }

  // Try partial match - check if category contains any key
  for (const [key, icon] of Object.entries(CATEGORY_ICONS)) {
    if (lowerName.includes(key) || key.includes(lowerName)) {
      return icon;
    }
  }

  return DEFAULT_ICON;
}

function IconComponent({ iconConfig, size }) {
  const { name, type, color } = iconConfig;

  try {
    switch (type) {
      case 'MaterialCommunityIcons':
        return <MaterialCommunityIcons name={name} size={size} color={color} />;
      case 'FontAwesome5':
        return <FontAwesome5 name={name} size={size} color={color} />;
      case 'Ionicons':
        return <Ionicons name={name} size={size} color={color} />;
      default:
        return <Ionicons name="business" size={size} color={color} />;
    }
  } catch (e) {
    // Fallback if icon doesn't exist
    return <Ionicons name="business" size={size} color="#607D8B" />;
  }
}

export default function CategoryCard({ name, count, onPress }) {
  const { colors } = useTheme();
  const iconConfig = getCategoryIcon(name);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.cardBackground }]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${name} category, ${count} ${count === 1 ? 'supplier' : 'suppliers'}`}
      accessibilityHint="Double tap to view suppliers in this category"
    >
      <View
        style={[styles.iconContainer, { backgroundColor: iconConfig.color + '20' }]}
        accessibilityElementsHidden={true}
        importantForAccessibility="no-hide-descendants"
      >
        <IconComponent iconConfig={iconConfig} size={26} />
      </View>
      <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
        {name}
      </Text>
      <Text style={[styles.count, { color: colors.textSecondary }]}>
        {count} {count === 1 ? 'supplier' : 'suppliers'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 4,
    flex: 1,
    minHeight: 130,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    justifyContent: 'flex-start',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: 6,
    lineHeight: 20,
  },
  count: {
    fontSize: 13,
    fontWeight: '500',
  },
});
