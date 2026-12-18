/**
 * Гирлянда из разноцветных лампочек с мягким мерцанием.
 * При системном уменьшении движения лампочки горят статично.
 */
import React, { useEffect, useMemo } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useTheme } from '../../state/AppContexts';
import { GARLAND_COLORS } from '../../theme/newYear';
import { useReduceMotion } from './useReduceMotion';

const BULBS = 13;
const OFFSETS = [0, 3, 5, 4, 1, -1, 0, 2, 5, 4, 2, 0, -1];

export function NewYearGarland({ testID }: { testID?: string }) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const values = useMemo(() => Array.from({ length: BULBS }, () => new Animated.Value(0)), []);
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    if (reduceMotion) {
      values.forEach((v) => v.setValue(0.6));
      return;
    }
    const loops = values.map((value, index) => {
      const duration = 850 + (index % 4) * 160;
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay((index % 5) * 140),
          Animated.timing(value, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: useNative,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: useNative,
          }),
        ])
      );
      loop.start();
      return loop;
    });
    return () => loops.forEach((loop) => loop.stop());
  }, [reduceMotion, useNative, values]);

  return (
    <View testID={testID} pointerEvents="none" accessible={false} style={styles.wrap}>
      <View style={[styles.wire, { backgroundColor: colors.border }]} />
      <View style={styles.row}>
        {values.map((value, index) => {
          const color = GARLAND_COLORS[index % GARLAND_COLORS.length]!;
          if (reduceMotion) {
            return (
              <View key={index} style={[styles.slot, { transform: [{ translateY: OFFSETS[index] ?? 0 }] }]}>
                <View style={[styles.bulb, { backgroundColor: color, opacity: 0.85 }]} />
              </View>
            );
          }
          const opacity = value.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] });
          const scale = value.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.15] });
          return (
            <View key={index} style={[styles.slot, { transform: [{ translateY: OFFSETS[index] ?? 0 }] }]}>
              <Animated.View
                style={[
                  styles.bulb,
                  {
                    backgroundColor: color,
                    opacity,
                    transform: [{ scale }],
                    shadowColor: color,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 34 },
  wire: { position: 'absolute', top: 7, left: 4, right: 4, height: 1, opacity: 0.7 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  slot: { width: 14, height: 24, alignItems: 'center', justifyContent: 'center' },
  bulb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowOpacity: 0.75,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
});
