import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function StockLevelIndicator({ quantity, minQuantity, unit = 'pcs', showLabel = true }) {
  const getStockStatus = () => {
    if (quantity === 0) {
      return { status: 'out', color: '#FF3B30', label: 'Out of Stock', icon: 'close-circle' };
    }
    if (quantity <= minQuantity) {
      return { status: 'low', color: '#FF9500', label: 'Low Stock', icon: 'warning' };
    }
    if (quantity <= minQuantity * 2) {
      return { status: 'medium', color: '#FFCC00', label: 'Medium Stock', icon: 'alert-circle' };
    }
    return { status: 'good', color: '#34C759', label: 'In Stock', icon: 'checkmark-circle' };
  };

  const { status, color, label, icon } = getStockStatus();
  const percentage = minQuantity > 0 ? Math.min(100, (quantity / (minQuantity * 3)) * 100) : 100;

  return (
    <View style={styles.container}>
      <View style={styles.barContainer}>
        <View style={[styles.barFill, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
      <View style={styles.info}>
        <View style={styles.statusRow}>
          <Ionicons name={icon} size={14} color={color} />
          {showLabel && <Text style={[styles.statusText, { color }]}>{label}</Text>}
        </View>
        <Text style={styles.quantityText}>
          {quantity} {unit}
        </Text>
      </View>
    </View>
  );
}

export function StockBadge({ quantity, minQuantity, size = 'medium' }) {
  const getStockStatus = () => {
    if (quantity === 0) {
      return { color: '#FF3B30', bgColor: '#FF3B3015', label: 'Out' };
    }
    if (quantity <= minQuantity) {
      return { color: '#FF9500', bgColor: '#FF950015', label: 'Low' };
    }
    return { color: '#34C759', bgColor: '#34C75915', label: 'OK' };
  };

  const { color, bgColor, label } = getStockStatus();
  const sizeStyles = size === 'small' ? styles.badgeSmall : styles.badgeMedium;
  const textSize = size === 'small' ? styles.badgeTextSmall : styles.badgeTextMedium;

  return (
    <View style={[styles.badge, sizeStyles, { backgroundColor: bgColor }]}>
      <Text style={[styles.badgeText, textSize, { color }]}>{label}</Text>
    </View>
  );
}

export function StockQuantityDisplay({ quantity, unit = 'pcs', minQuantity }) {
  const isLow = quantity <= minQuantity;
  const isOut = quantity === 0;

  return (
    <View style={styles.quantityDisplay}>
      <Text style={[
        styles.quantityValue,
        isOut && styles.quantityOut,
        isLow && !isOut && styles.quantityLow,
      ]}>
        {quantity}
      </Text>
      <Text style={styles.unitText}>{unit}</Text>
    </View>
  );
}

export function StockMovementIndicator({ type, quantity }) {
  const isPositive = ['in', 'return'].includes(type);
  const color = isPositive ? '#34C759' : '#FF3B30';
  const icon = isPositive ? 'arrow-up' : 'arrow-down';
  const prefix = isPositive ? '+' : '-';

  return (
    <View style={[styles.movementContainer, { backgroundColor: `${color}15` }]}>
      <Ionicons name={icon} size={12} color={color} />
      <Text style={[styles.movementText, { color }]}>
        {prefix}{quantity}
      </Text>
    </View>
  );
}

export function ReorderSuggestion({ item, onCreateQuote }) {
  if (item.quantity > item.min_quantity) return null;

  const suggestedQuantity = (item.min_quantity * 3) - item.quantity;

  return (
    <View style={styles.reorderContainer}>
      <View style={styles.reorderHeader}>
        <Ionicons name="cart" size={16} color="#FF9500" />
        <Text style={styles.reorderTitle}>Reorder Suggested</Text>
      </View>
      <Text style={styles.reorderText}>
        Consider ordering {suggestedQuantity} {item.unit} to maintain optimal stock levels.
      </Text>
      {onCreateQuote && (
        <View style={styles.reorderAction}>
          <Text style={styles.reorderActionText} onPress={() => onCreateQuote(item, suggestedQuantity)}>
            Create Quote Request
          </Text>
        </View>
      )}
    </View>
  );
}

export function InventoryValueDisplay({ value, currency = '$' }) {
  const formattedValue = value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <View style={styles.valueContainer}>
      <Text style={styles.valueLabel}>Total Value</Text>
      <Text style={styles.valueAmount}>
        {currency}{formattedValue}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  barContainer: {
    height: 6,
    backgroundColor: '#e9ecef',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  info: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  quantityText: {
    fontSize: 12,
    color: '#666',
  },
  badge: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeMedium: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontWeight: '600',
  },
  badgeTextSmall: {
    fontSize: 10,
  },
  badgeTextMedium: {
    fontSize: 12,
  },
  quantityDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  quantityValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  quantityOut: {
    color: '#FF3B30',
  },
  quantityLow: {
    color: '#FF9500',
  },
  unitText: {
    fontSize: 14,
    color: '#666',
  },
  movementContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  movementText: {
    fontSize: 12,
    fontWeight: '600',
  },
  reorderContainer: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  reorderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  reorderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E65100',
  },
  reorderText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  reorderAction: {
    marginTop: 10,
    alignItems: 'flex-start',
  },
  reorderActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  valueContainer: {
    alignItems: 'center',
  },
  valueLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  valueAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
});
