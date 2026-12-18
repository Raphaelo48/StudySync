/** Праздничная плашка с поздравлением; используется на главной и в предпросмотре оформления. */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../state/AppContexts';
import { newYearGreeting } from '../../logic/newYear';
import { NEW_YEAR } from '../../theme/newYear';

export function NewYearBanner({ compact = false, testID = 'newyear-banner' }: { compact?: boolean; testID?: string }) {
  const { colors, fontSizes, radii, spacing, isDark } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        styles.row,
        {
          paddingVertical: compact ? spacing.sm : spacing.md,
          paddingHorizontal: spacing.md,
          borderRadius: radii.md,
          backgroundColor: isDark ? 'rgba(255, 209, 102, 0.12)' : 'rgba(255, 209, 102, 0.2)',
          borderColor: NEW_YEAR.goldBorder,
        },
      ]}
    >
      <Ionicons name="sparkles" size={16} color={NEW_YEAR.gold} />
      <Text
        style={{
          flex: 1,
          color: isDark ? NEW_YEAR.goldBright : NEW_YEAR.goldDark,
          fontSize: fontSizes.sm,
          fontWeight: '700',
        }}
      >
        {newYearGreeting()}
      </Text>
      <Ionicons name="snow" size={16} color={isDark ? '#EAF4FF' : NEW_YEAR.iceDeep} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1 },
});
