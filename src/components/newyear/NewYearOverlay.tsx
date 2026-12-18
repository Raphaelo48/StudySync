/**
 * Новогодний снегопад поверх интерфейса. Не перехватывает нажатия и
 * отключается настройкой «Новогоднее настроение» или системным уменьшением движения.
 */
import React, { useEffect, useMemo } from 'react';
import { Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings, useTheme } from '../../state/AppContexts';
import { snowColor } from '../../theme/newYear';
import { useReduceMotion } from './useReduceMotion';

interface Flake {
  id: number;
  /** Доля ширины экрана 0..1. */
  left: number;
  /** Размер точки или иконки. */
  size: number;
  /** Длительность одного спуска, мс. */
  duration: number;
  /** Задержка перед стартом, мс. */
  delay: number;
  /** Горизонтальное смещение при покачивании, px. */
  drift: number;
  opacity: number;
  icon: boolean;
  /** Доля высоты экрана для статичного режима. */
  top: number;
}

/** Детерминированный генератор: снег не «прыгает» при каждом перерисовывании. */
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const FLAKES: Flake[] = (() => {
  const rnd = mulberry32(20261231);
  const out: Flake[] = [];
  for (let i = 0; i < 22; i += 1) {
    const icon = i < 5;
    const duration = 9000 + Math.round(rnd() * 9000);
    out.push({
      id: i,
      left: rnd(),
      size: icon ? 10 + Math.round(rnd() * 5) : 2 + Math.round(rnd() * 3),
      duration,
      delay: Math.round(rnd() * duration),
      drift: Math.round((rnd() - 0.5) * 80),
      opacity: icon ? 0.5 + rnd() * 0.35 : 0.3 + rnd() * 0.4,
      icon,
      top: rnd(),
    });
  }
  return out;
})();

function FlakeView({ flake, color }: { flake: Flake; color: string }) {
  if (flake.icon) return <Ionicons name="snow" size={flake.size} color={color} />;
  return (
    <View
      style={{
        width: flake.size,
        height: flake.size,
        borderRadius: flake.size / 2,
        backgroundColor: color,
      }}
    />
  );
}

export function NewYearOverlay() {
  const { settings, ready } = useSettings();
  const { isDark } = useTheme();
  const reduceMotion = useReduceMotion();
  const { width, height } = useWindowDimensions();
  const enabled = ready && settings.newYearStyle;
  const animated = enabled && !reduceMotion;

  const values = useMemo(() => FLAKES.map(() => new Animated.Value(0)), []);
  const color = snowColor(isDark);
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    if (!animated) return;
    const loops = FLAKES.map((flake, index) => {
      const value = values[index]!;
      value.setValue(0);
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(flake.delay),
          Animated.timing(value, {
            toValue: 1,
            duration: flake.duration,
            easing: Easing.linear,
            useNativeDriver: useNative,
          }),
          Animated.timing(value, { toValue: 0, duration: 0, useNativeDriver: useNative }),
        ])
      );
      loop.start();
      return loop;
    });
    return () => loops.forEach((loop) => loop.stop());
  }, [animated, useNative, values]);

  if (!enabled) return null;

  return (
    <View
      pointerEvents="none"
      testID="newyear-overlay"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.fill}
    >
      {FLAKES.map((flake, index) => {
        const left = flake.left * width;
        if (!animated) {
          return (
            <View
              key={flake.id}
              style={{
                position: 'absolute',
                left,
                top: flake.top * height,
                opacity: flake.opacity,
              }}
            >
              <FlakeView flake={flake} color={color} />
            </View>
          );
        }
        const value = values[index]!;
        const translateY = value.interpolate({ inputRange: [0, 1], outputRange: [-30, height + 30] });
        const translateX = value.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, flake.drift, 0] });
        const opacity = value.interpolate({
          inputRange: [0, 0.12, 0.85, 1],
          outputRange: [0, flake.opacity, flake.opacity, 0],
        });
        const rotate = flake.icon
          ? value.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '240deg'] })
          : '0deg';
        return (
          <Animated.View
            key={flake.id}
            style={{
              position: 'absolute',
              left,
              top: -30,
              opacity,
              transform: [{ translateY }, { translateX }, { rotate }],
            }}
          >
            <FlakeView flake={flake} color={color} />
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
});
