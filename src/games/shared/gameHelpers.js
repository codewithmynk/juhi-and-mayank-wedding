import { useEffect, useRef } from 'react';

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const rand = (min, max) => min + Math.random() * (max - min);

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function teamLabel(teamSide, lang = 'gu') {
  if (lang === 'gu') return teamSide === 'var' ? 'વર પક્ષ' : 'કન્યા પક્ષ';
  return teamSide === 'var' ? 'Var Paksh' : 'Kanya Paksh';
}

/**
 * Keeps a ref always synced to the latest value (avoids stale closures inside RAF/intervals).
 */
export function useLatestRef(value) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
}

/**
 * Safe timeout manager that clears all pending timeouts automatically on unmount.
 */
export function useSafeTimeouts() {
  const timers = useRef(new Set());

  const setSafeTimeout = (fn, ms) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
    return id;
  };

  const clearAllTimeouts = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current.clear();
  };

  useEffect(() => clearAllTimeouts, []);

  return { setSafeTimeout, clearAllTimeouts };
}
