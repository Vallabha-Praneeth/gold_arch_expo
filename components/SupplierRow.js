
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, BorderRadius } from '../constants';

export default function SupplierRow({ supplier, onPress, showTags = true }) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${supplier.name}, located in ${supplier.city || 'Unknown'}`}
    >
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        {supplier.logoUrl ? (
          <Image source={{ uri: supplier.logoUrl }} style={styles.avatar} />
        ) : (
          <View
            style={[
              styles.avatarPlaceholder,
              { backgroundColor: getColorForName(supplier.name) },
            ]}
          >
            <Text style={styles.avatarText}>{getInitials(supplier.name)}</Text>
          </View>
        )}

        {/* Verified badge */}
        {supplier.verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {supplier.name}
          </Text>

          {/* Featured star */}
          {supplier.featured && (
            <Ionicons name="star" size={14} color={Colors.warning} />
          )}
        </View>

        {/* Location & Rating */}
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={12} color={Colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>
            {supplier.city || 'Unknown'}
          </Text>

          {supplier.ownerRating && (
            <>
              <Text style={styles.separator}>•</Text>
              <Ionicons name="star" size={12} color={Colors.warning} />
              <Text style={styles.rating}>{supplier.ownerRating.toFixed(1)}</Text>
            </>
          )}
        </View>

        {/* Product Tags */}
        {showTags && supplier.products && (
          <View style={styles.tagsRow}>
            {supplier.products
              .split(',')
              .slice(0, 2)
              .map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText} numberOfLines={1}>
                    {tag.trim()}
                  </Text>
                </View>
              ))}
          </View>
        )}
      </View>

      {/* Chevron */}
      <Ionicons name="chevron-forward" size={20} color={Colors.lightGray} />
    </TouchableOpacity>
  );
}

// Helper functions
function getInitials(name) {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

function getColorForName(name) {
  const colors = [
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA07A',
    '#98D8C8',
    '#F7DC6F',
    '#BB8FCE',
    '#85C1E2',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.extraLightGray,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    ...Typography.h5,
    color: Colors.white,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.sm,
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  name: {
    ...Typography.bodyBold,
    color: Colors.text,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  location: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  separator: {
    ...Typography.caption,
    color: Colors.lightGray,
    marginHorizontal: Spacing.xs,
  },
  rating: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginLeft: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  tagText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
  },
});
