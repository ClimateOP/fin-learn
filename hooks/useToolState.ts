'use client';
import { useCallback, useMemo, useSyncExternalStore } from 'react';

const PRACTICED_KEY = 'finlearn_practiced_tools';
const TOOL_EVENT = 'finlearn-tools-updated';

function subscribeToTools(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const onChange = () => callback();
  window.addEventListener(TOOL_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(TOOL_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function readStorageItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function markToolPracticed(toolId: string) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(PRACTICED_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(toolId)) {
      window.localStorage.setItem(PRACTICED_KEY, JSON.stringify([...list, toolId]));
      window.dispatchEvent(new Event(TOOL_EVENT));
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function usePracticedTools(): Set<string> {
  const raw = useSyncExternalStore(
    subscribeToTools,
    () => readStorageItem(PRACTICED_KEY),
    () => null,
  );

  return useMemo(() => {
    if (!raw) return new Set<string>();
    try {
      const list = JSON.parse(raw);
      return Array.isArray(list) ? new Set<string>(list) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  }, [raw]);
}

function parseToolState<T>(raw: string | null, defaultState: T): T {
  if (!raw) return defaultState;
  try {
    const parsed = JSON.parse(raw) as Partial<T>;
    if (
      typeof defaultState === 'object' &&
      defaultState !== null &&
      !Array.isArray(defaultState) &&
      typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      return { ...defaultState, ...parsed } as T;
    }
    return parsed as T;
  } catch {
    return defaultState;
  }
}

export function useToolState<T>(toolId: string, defaultState: T) {
  const storageKey = `finlearn_in_tool_${toolId}`;

  const raw = useSyncExternalStore(
    subscribeToTools,
    () => readStorageItem(storageKey),
    () => null,
  );

  const state = useMemo(
    () => parseToolState(raw, defaultState),
    [raw, defaultState],
  );

  const update = useCallback(
    (updater: T | ((prev: T) => T)) => {
      markToolPracticed(toolId);
      const current = parseToolState(readStorageItem(storageKey), defaultState);
      const next =
        typeof updater === 'function'
          ? (updater as (p: T) => T)(current)
          : updater;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
        window.dispatchEvent(new Event(TOOL_EVENT));
      } catch {
        // Ignore quota errors
      }
    },
    [defaultState, storageKey, toolId],
  );

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event(TOOL_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  return { state, setState: update, reset };
}
