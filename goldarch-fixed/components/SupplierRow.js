import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RatingDisplay } from './Rating';

export default function SupplierRow({ supplier, onPress }) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${supplier.name}, located in ${supplier.city || 'location not specified'}`}
      accessibilityHint="Double tap to view supplier details"
    >
      <View style={styles.iconContainer}>
        {supplier.logoUrl ? (
          <Image source={{ uri: supplier.logoUrl }} style={styles.logo} />
        ) : (
          <Ionicons name="business" size={20} color="#007AFF" />
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {supplier.name}
          </Text>
          {supplier.verified && (
            <Ionicons name="checkmark-circle" size={16} color="#34C759" style={styles.verifiedIcon} />
          )}
          {supplier.featured && (
            <Ionicons name="star" size={16} color="#FFB800" style={styles.featuredIcon} />
          )}
        </View>
        <View style={styles.metaRow}>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color="#888" />
            <Text style={styles.city} numberOfLines={1}>
              {supplier.city || 'Location not specified'}
            </Text>
          </View>
          {supplier.ownerRating && supplier.ownerRating > 0 && (
            <RatingDisplay rating={supplier.ownerRating} />
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 72,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#007AFF15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    overflow: 'hidden',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginRight: 6,
    flex: 1,
  },
  verifiedIcon: {
    marginRight: 4,
  },
  featuredIcon: {
    marginRight: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  city: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
});
