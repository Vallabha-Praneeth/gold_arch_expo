
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, BorderRadius } from '../constants';

export default function FAB({ icon, label, onPress, color = Colors.primary, position = 'bottomRight' }) {
  return (
    <TouchableOpacity
      style={[
        styles.fab,
        { backgroundColor: color },
        position === 'bottomRight' && styles.fabBottomRight,
        position === 'bottomCenter' && styles.fabBottomCenter,
      ]}
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={label || 'Add'}
    >
      <Ionicons name={icon} size={24} color={Colors.white} />
      {label && <Text style={styles.fabLabel}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    ...Shadows.large,
  },
  fabBottomRight: {
    right: Spacing.xl,
    bottom: Spacing.xl,
  },
  fabBottomCenter: {
    left: '50%',
    bottom: Spacing.xl,
    transform: [{ translateX: -50 }],
  },
  fabLabel: {
    ...Typography.buttonMedium,
    color: Colors.white,
    marginLeft: Spacing.sm,
  },
});
