import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useTheme';

/**
 * Skeleton Loading Components
 * Provides animated skeleton loaders for different UI elements
 */

export function SkeletonPulse({ children, style }) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View style={[{ opacity, backgroundColor: colors.skeleton }, style]}>
      {children}
    </Animated.View>
  );
}

export function SkeletonLine({ width = '100%', height = 16, style, marginBottom = 12 }) {
  return (
    <SkeletonPulse
      style={[
        styles.line,
        {
          width,
          height,
          marginBottom,
          borderRadius: height / 2,
        },
        style,
      ]}
    />
  );
}

export function SkeletonCircle({ size = 40, style }) {
  return (
    <SkeletonPulse
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        style,
      ]}
    />
  );
}

export function SkeletonRect({ width = '100%', height = 100, borderRadius = 12, style }) {
  return (
    <SkeletonPulse
      style={[
        {
          width,
          height,
          borderRadius,
        },
        style,
      ]}
    />
  );
}

// Skeleton for list item (e.g., supplier, project, deal)
export function SkeletonListItem({ showAvatar = true, lines = 2 }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.listItem, { backgroundColor: colors.surface }]}>
      {showAvatar && <SkeletonCircle size={48} style={{ marginRight: 12 }} />}
      <View style={{ flex: 1 }}>
        <SkeletonLine width="70%" height={18} marginBottom={8} />
        {Array.from({ length: lines }).map((_, i) => (
          <SkeletonLine
            key={i}
            width={i === lines - 1 ? '50%' : '90%'}
            height={14}
            marginBottom={i === lines - 1 ? 0 : 8}
          />
        ))}
      </View>
    </View>
  );
}

// Skeleton for card (e.g., category, project card)
export function SkeletonCard({ height = 120 }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, height }]}>
      <SkeletonCircle size={48} style={{ marginBottom: 12 }} />
      <SkeletonLine width="80%" height={16} marginBottom={8} />
      <SkeletonLine width="60%" height={14} marginBottom={0} />
    </View>
  );
}

// Skeleton for dashboard metric card
export function SkeletonMetricCard() {
  const { colors } = useTheme();

  return (
    <View style={[styles.metricCard, { backgroundColor: colors.surface }]}>
      <SkeletonLine width="40%" height={14} marginBottom={12} />
      <SkeletonLine width="60%" height={24} marginBottom={8} />
      <SkeletonLine width="50%" height={12} marginBottom={0} />
    </View>
  );
}

// Skeleton for table row
export function SkeletonTableRow({ columns = 3 }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.tableRow, { backgroundColor: colors.surface }]}>
      {Array.from({ length: columns }).map((_, i) => (
        <View key={i} style={{ flex: 1, marginRight: i < columns - 1 ? 12 : 0 }}>
          <SkeletonLine
            width={i === 0 ? '80%' : '100%'}
            height={16}
            marginBottom={0}
          />
        </View>
      ))}
    </View>
  );
}

// Skeleton for detail screen
export function SkeletonDetailScreen() {
  const { colors } = useTheme();

  return (
    <View style={{ padding: 20 }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', marginBottom: 24 }}>
        <SkeletonCircle size={80} style={{ marginRight: 16 }} />
        <View style={{ flex: 1 }}>
          <SkeletonLine width="70%" height={24} marginBottom={12} />
          <SkeletonLine width="40%" height={16} marginBottom={0} />
        </View>
      </View>

      {/* Info section */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={{ marginBottom: 16 }}>
            <SkeletonLine width="30%" height={12} marginBottom={8} />
            <SkeletonLine width="70%" height={16} marginBottom={0} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {},
  listItem: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  tableRow: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  section: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
});
