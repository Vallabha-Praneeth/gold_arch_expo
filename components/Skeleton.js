
import { View, StyleSheet, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { Colors, BorderRadius } from '../constants';

export function SkeletonBox({ width, height, borderRadius = BorderRadius.md, style }) {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnimation, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnimation, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = shimmerAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 1, 0.3],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width, height, borderRadius, opacity },
        style,
      ]}
    />
  );
}

export function SkeletonSupplierRow() {
  return (
    <View style={styles.supplierRow}>
      <SkeletonBox width={48} height={48} borderRadius={BorderRadius.md} />
      <View style={styles.supplierRowContent}>
        <SkeletonBox width="70%" height={16} />
        <SkeletonBox width="50%" height={14} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

export function SkeletonCategoryCard() {
  return (
    <View style={styles.categoryCard}>
      <SkeletonBox width={50} height={50} borderRadius={BorderRadius.md} />
      <SkeletonBox width="80%" height={16} style={{ marginTop: 12 }} />
      <SkeletonBox width="50%" height={14} style={{ marginTop: 8 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.extraLightGray,
  },
  supplierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  supplierRowContent: {
    flex: 1,
    marginLeft: 12,
  },
  categoryCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: 16,
    marginHorizontal: 4,
    marginBottom: 12,
    flex: 1,
    minHeight: 140,
  },
});
