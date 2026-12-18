import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Системная настройка «уменьшение движения». До выяснения считаем анимации
 * нежелательными: если API недоступно (например, в тестах), декор остаётся статичным.
 */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(true);

  useEffect(() => {
    let mounted = true;
    const apply = (value: boolean) => {
      if (mounted) setReduce(Boolean(value));
    };
    let sub: { remove?: () => void } | undefined;
    try {
      const result = AccessibilityInfo.isReduceMotionEnabled?.();
      if (result && typeof result.then === 'function') {
        void result.then(apply).catch(() => {});
      }
      sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', apply);
    } catch {
      // API недоступен — оставляем анимации выключенными.
    }
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  return reduce;
}
