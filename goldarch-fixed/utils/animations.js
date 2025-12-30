import { Animated, Easing } from 'react-native';

/**
 * Animation Utilities
 * Reusable animation functions for consistent UI transitions
 */

// Fade in animation
export function fadeIn(animatedValue, duration = 300, delay = 0) {
  return Animated.timing(animatedValue, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.out(Easing.ease),
    useNativeDriver: true,
  });
}

// Fade out animation
export function fadeOut(animatedValue, duration = 300, delay = 0) {
  return Animated.timing(animatedValue, {
    toValue: 0,
    duration,
    delay,
    easing: Easing.in(Easing.ease),
    useNativeDriver: true,
  });
}

// Slide up animation
export function slideUp(animatedValue, toValue = 0, duration = 300) {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
}

// Slide down animation
export function slideDown(animatedValue, toValue = 100, duration = 300) {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: true,
  });
}

// Scale animation
export function scale(animatedValue, toValue = 1, duration = 200) {
  return Animated.spring(animatedValue, {
    toValue,
    friction: 5,
    tension: 100,
    useNativeDriver: true,
  });
}

// Bounce animation
export function bounce(animatedValue) {
  return Animated.sequence([
    Animated.timing(animatedValue, {
      toValue: 0.9,
      duration: 100,
      useNativeDriver: true,
    }),
    Animated.spring(animatedValue, {
      toValue: 1,
      friction: 3,
      tension: 100,
      useNativeDriver: true,
    }),
  ]);
}

// Shake animation (for errors)
export function shake(animatedValue) {
  return Animated.sequence([
    Animated.timing(animatedValue, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(animatedValue, { toValue: -10, duration: 50, useNativeDriver: true }),
    Animated.timing(animatedValue, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(animatedValue, { toValue: 0, duration: 50, useNativeDriver: true }),
  ]);
}

// Stagger animation for list items
export function staggerList(items, createAnimation, staggerDelay = 50) {
  return Animated.stagger(
    staggerDelay,
    items.map((item, index) => createAnimation(item, index))
  );
}

// Parallel animations
export function parallel(...animations) {
  return Animated.parallel(animations);
}

// Sequential animations
export function sequence(...animations) {
  return Animated.sequence(animations);
}

// Press animation (scale down then up)
export function pressAnimation(scaleValue) {
  return Animated.sequence([
    Animated.timing(scaleValue, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }),
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }),
  ]);
}

// Rotate animation
export function rotate(animatedValue, duration = 300) {
  return Animated.timing(animatedValue, {
    toValue: 1,
    duration,
    easing: Easing.linear,
    useNativeDriver: true,
  });
}

// Create a looping animation
export function loop(animation) {
  return Animated.loop(animation);
}

// Preset: Card entrance animation
export function cardEntrance(opacity, translateY) {
  return Animated.parallel([
    fadeIn(opacity, 300),
    slideUp(translateY, 0, 300),
  ]);
}

// Preset: Modal entrance
export function modalEntrance(opacity, scale) {
  return Animated.parallel([
    fadeIn(opacity, 250),
    Animated.spring(scale, {
      toValue: 1,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }),
  ]);
}

// Preset: Modal exit
export function modalExit(opacity, scale) {
  return Animated.parallel([
    fadeOut(opacity, 200),
    Animated.timing(scale, {
      toValue: 0.9,
      duration: 200,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }),
  ]);
}

// Success feedback animation (scale up with bounce)
export function successFeedback(scaleValue) {
  return Animated.sequence([
    Animated.timing(scaleValue, {
      toValue: 1.1,
      duration: 150,
      useNativeDriver: true,
    }),
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 4,
      tension: 100,
      useNativeDriver: true,
    }),
  ]);
}
