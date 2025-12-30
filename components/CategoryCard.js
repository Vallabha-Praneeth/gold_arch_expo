
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Typography, Spacing, Shadows, BorderRadius } from '../constants';

export default function CategoryCard({ name, count, onPress, iconConfig }) {
  const gradientColors = getGradientForCategory(name);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`${name} category, ${count} ${count === 1 ? 'supplier' : 'suppliers'}`}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Ionicons name={iconConfig.name} size={28} color="#fff" />
        </View>

        {/* Category Name */}
        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>

        {/* Count Badge */}
        <View style={styles.countBadge}>
          <Text style={styles.count}>{count}</Text>
          <Text style={styles.countLabel}>suppliers</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function getGradientForCategory(categoryName) {
  const gradients = {
    'main doors': ['#795548', '#A1887F'],
    'kitchen': ['#607D8B', '#90A4AE'],
    'led lighting': ['#FFC107', '#FFD54F'],
    'panels': ['#8B4513', '#A0522D'],
    'sanitary': ['#2196F3', '#64B5F6'],
    'tiles': ['#9C27B0', '#BA68C8'],
    'furniture': ['#4CAF50', '#81C784'],
    'hardware': ['#455A64', '#78909C'],
  };

  const key = categoryName.toLowerCase();
  return gradients[key] || ['#007AFF', '#5AC8FA'];
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  gradient: {
    padding: Spacing.lg,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    backdropFilter: 'blur(10px)',
  },
  name: {
    ...Typography.h4,
    color: '#fff',
    textTransform: 'capitalize',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  countBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  count: {
    ...Typography.h5,
    color: '#fff',
    fontWeight: '700',
  },
  countLabel: {
    ...Typography.footnote,
    color: '#fff',
    marginLeft: Spacing.xs,
  },
});
