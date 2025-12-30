import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function Rating({ rating, maxRating = 5, size = 20, readonly = false, onRatingChange }) {
  const handlePress = (index) => {
    if (!readonly && onRatingChange) {
      onRatingChange(index + 1);
    }
  };

  return (
    <View style={styles.container}>
      {[...Array(maxRating)].map((_, index) => {
        const filled = index < Math.floor(rating || 0);
        const half = !filled && index < Math.ceil(rating || 0) && rating % 1 !== 0;

        return (
          <TouchableOpacity
            key={index}
            onPress={() => handlePress(index)}
            disabled={readonly}
            activeOpacity={readonly ? 1 : 0.6}
          >
            <Ionicons
              name={filled ? 'star' : half ? 'star-half' : 'star-outline'}
              size={size}
              color="#FFB800"
              style={styles.star}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function RatingDisplay({ rating, count, showCount = false }) {
  if (!rating && !count) return null;

  return (
    <View style={styles.displayContainer}>
      <Rating rating={rating || 0} readonly size={16} />
      {rating > 0 && (
        <Text style={styles.ratingText}>
          {rating.toFixed(1)}
        </Text>
      )}
      {showCount && count > 0 && (
        <Text style={styles.countText}>
          ({count})
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    marginRight: 4,
  },
  displayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  countText: {
    fontSize: 13,
    color: '#666',
  },
});
