import { useRef } from 'react';
import { Animated, TouchableOpacity, Pressable } from 'react-native';
import { pressAnimation, successFeedback } from '../utils/animations';

/**
 * AnimatedButton - Button with press animation
 * Scales down slightly when pressed, then springs back
 */
export function AnimatedButton({
  children,
  style,
  onPress,
  disabled,
  feedback = 'press', // 'press', 'success', 'none'
  ...props
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (feedback === 'press' || feedback === 'success') {
      Animated.timing(scale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (feedback === 'press') {
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }).start();
    } else if (feedback === 'success') {
      successFeedback(scale).start();
    }
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      {...props}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

/**
 * AnimatedPressable - Modern Pressable with animation
 * Uses React Native's new Pressable API
 */
export function AnimatedPressable({
  children,
  style,
  onPress,
  disabled,
  ...props
}) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => {
        Animated.timing(scale, {
          toValue: 0.95,
          duration: 100,
          useNativeDriver: true,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }).start();
      }}
      onPress={onPress}
      {...props}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

/**
 * AnimatedIconButton - Icon button with scale animation
 * Perfect for header buttons, action buttons
 */
export function AnimatedIconButton({
  children,
  style,
  onPress,
  disabled,
  size = 40,
  ...props
}) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <TouchableOpacity
      activeOpacity={0.6}
      disabled={disabled}
      onPressIn={() => {
        Animated.timing(scale, {
          toValue: 0.9,
          duration: 100,
          useNativeDriver: true,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          tension: 150,
          useNativeDriver: true,
        }).start();
      }}
      onPress={onPress}
      style={[
        {
          width: size,
          height: size,
          justifyContent: 'center',
          alignItems: 'center',
        },
        style,
      ]}
      {...props}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

/**
 * AnimatedCard - Card with press animation
 * For list items, category cards, etc.
 */
export function AnimatedCard({
  children,
  style,
  onPress,
  disabled,
  ...props
}) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <TouchableOpacity
      activeOpacity={0.95}
      disabled={disabled || !onPress}
      onPressIn={() => {
        Animated.timing(scale, {
          toValue: 0.98,
          duration: 150,
          useNativeDriver: true,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }).start();
      }}
      onPress={onPress}
      {...props}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

/**
 * AnimatedFab - Floating Action Button with animation
 * Scales and has ripple effect
 */
export function AnimatedFab({
  children,
  style,
  onPress,
  disabled,
  size = 56,
  ...props
}) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={disabled}
      onPressIn={() => {
        Animated.timing(scale, {
          toValue: 0.9,
          duration: 100,
          useNativeDriver: true,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 100,
          useNativeDriver: true,
        }).start();
      }}
      onPress={onPress}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          justifyContent: 'center',
          alignItems: 'center',
          elevation: 6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        },
        style,
      ]}
      {...props}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}
