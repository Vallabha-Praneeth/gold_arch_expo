import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { fadeIn, slideUp, cardEntrance } from '../utils/animations';

/**
 * AnimatedView - Auto-animating view component
 * Automatically animates in when mounted
 */
export function AnimatedView({
  children,
  style,
  delay = 0,
  duration = 300,
  animation = 'fadeIn', // 'fadeIn', 'slideUp', 'card'
  ...props
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    let anim;

    if (animation === 'fadeIn') {
      anim = fadeIn(opacity, duration, delay);
    } else if (animation === 'slideUp') {
      anim = slideUp(translateY, 0, duration);
    } else if (animation === 'card') {
      anim = cardEntrance(opacity, translateY);
    }

    if (anim) {
      anim.start();
    }
  }, []);

  const animatedStyle = {
    opacity: animation === 'fadeIn' || animation === 'card' ? opacity : 1,
    transform: animation === 'slideUp' || animation === 'card'
      ? [{ translateY }]
      : [],
  };

  return (
    <Animated.View style={[animatedStyle, style]} {...props}>
      {children}
    </Animated.View>
  );
}

/**
 * AnimatedListItem - Auto-animating list item with stagger
 * Use with index for stagger effect
 */
export function AnimatedListItem({
  children,
  style,
  index = 0,
  staggerDelay = 50,
  ...props
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    const delay = index * staggerDelay;

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);
  }, [index]);

  return (
    <Animated.View
      style={[
        {
          opacity,
          transform: [{ translateY }],
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Animated.View>
  );
}

/**
 * FadeInView - Simple fade in animation
 */
export function FadeInView({ children, style, delay = 0, duration = 300 }) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeIn(opacity, duration, delay).start();
  }, []);

  return (
    <Animated.View style={[{ opacity }, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * SlideUpView - Slide up animation
 */
export function SlideUpView({ children, style, delay = 0, duration = 300 }) {
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    slideUp(translateY, 0, duration).start();
  }, []);

  return (
    <Animated.View style={[{ transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * ScaleView - Scale animation
 */
export function ScaleView({ children, style, delay = 0 }) {
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 8,
      tension: 100,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      {children}
    </Animated.View>
  );
}
