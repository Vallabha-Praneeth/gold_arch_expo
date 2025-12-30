
import Animated, { FadeInRight, FadeInDown, Layout } from 'react-native-reanimated';
import SupplierRow from './SupplierRow';
import CategoryCard from './CategoryCard';

export function AnimatedSupplierRow({ supplier, index, onPress }) {
  return (
    <Animated.View
      entering={FadeInRight.delay(index * 50).springify()}
      layout={Layout.springify()}
    >
      <SupplierRow supplier={supplier} onPress={onPress} />
    </Animated.View>
  );
}

export function AnimatedCategoryCard({ category, index, onPress }) {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify()}
      layout={Layout.springify()}
    >
      <CategoryCard {...category} onPress={onPress} />
    </Animated.View>
  );
}
