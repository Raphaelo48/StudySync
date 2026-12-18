/**
 * Палитра новогоднего оформления. Используется поверх основной темы:
 * акцент пользователя не меняется, праздничные цвета — только декор.
 */
export const NEW_YEAR = {
  gold: '#FFD166',
  goldBright: '#FFE3A3',
  goldDark: '#8A5A00',
  goldBorder: 'rgba(255, 209, 102, 0.42)',
  red: '#FF6B6B',
  green: '#4FD1A1',
  ice: '#7CC4FF',
  iceDeep: '#4F8FDF',
  snowDark: 'rgba(255, 255, 255, 0.9)',
  snowLight: 'rgba(79, 143, 223, 0.55)',
} as const;

export const GARLAND_COLORS = [NEW_YEAR.red, NEW_YEAR.gold, NEW_YEAR.green, NEW_YEAR.ice] as const;

/** Цвет снежинок: на тёмной теме — белый, на светлой — холодный синий. */
export function snowColor(isDark: boolean): string {
  return isDark ? NEW_YEAR.snowDark : NEW_YEAR.snowLight;
}
